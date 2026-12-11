import { randomUUID } from 'node:crypto';
import { Inject, Injectable, Logger, Optional } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { ARMAZENAMENTO, ArmazenamentoDeArquivo } from '../../identidade/domain/ports/armazenamento.port';
import { NotificacaoUseCase } from '../../notificacao/application/notificacao.use-case';
import { fecharDivisao, ParteDaDivisao } from '../domain/divisao';
import { ContextoDoGasto, FalhaGasto, GASTOS, GastosRepositorio, PainelDeGastos } from '../domain/gasto.port';

const MIMES = new Set(['image/jpeg', 'image/png', 'image/webp']);
const LIMITE_BYTES = 10 * 1024 * 1024;

/** Grill: “gasto relevante” — mínimo na moeda original (override: EXPENSE_NOTIFY_MIN_AMOUNT). */
function minimoRelevante(): number {
  const raw = Number(process.env.EXPENSE_NOTIFY_MIN_AMOUNT ?? '50');
  return Number.isFinite(raw) && raw > 0 ? raw : 50;
}

export interface EntradaDeGasto {
  title?: string;
  description?: string;
  amount: number;
  currency: string;
  categoryId: string;
  context: ContextoDoGasto;
  expenseDate?: string;
  isEstimate?: boolean;
  paidByParticipantId: string;
  splits: ParteDaDivisao[];
}

@Injectable()
export class GastosUseCase {
  private readonly log = new Logger(GastosUseCase.name);

  constructor(
    @Inject(GASTOS) private readonly gastos: GastosRepositorio,
    @Inject(ARMAZENAMENTO) private readonly arquivos: ArmazenamentoDeArquivo,
    @Inject(DataSource) private readonly dados: DataSource, // tsx: Inject explícito
    @Optional() @Inject(NotificacaoUseCase) private readonly avisos?: NotificacaoUseCase,
  ) {}

  painel(userId: string, viagemId: string): Promise<PainelDeGastos | FalhaGasto> {
    return this.gastos.painel(userId, viagemId);
  }

  painelComoAdmin(viagemId: string): Promise<PainelDeGastos | FalhaGasto> {
    return this.gastos.painelComoAdmin(viagemId);
  }

  async criar(userId: string, viagemId: string, entrada: EntradaDeGasto): Promise<PainelDeGastos | FalhaGasto> {
    const gasto = preparar(entrada);
    if (gasto === 'divisao') return 'divisao';
    const resultado = await this.gastos.criar(userId, viagemId, gasto);
    if (typeof resultado === 'string') return resultado;
    if (!entrada.isEstimate && entrada.amount >= minimoRelevante()) {
      void this.avisarGastoRelevante(userId, viagemId, entrada).catch((erro) => {
        this.log.warn(`Aviso gasto: ${erro instanceof Error ? erro.message : String(erro)}`);
      });
    }
    return resultado;
  }

  editar(userId: string, viagemId: string, gastoId: string, entrada: EntradaDeGasto): Promise<PainelDeGastos | FalhaGasto> {
    const gasto = preparar(entrada);
    if (gasto === 'divisao') return Promise.resolve('divisao');
    return this.gastos.editar(userId, viagemId, gastoId, gasto);
  }

  excluir(userId: string, viagemId: string, gastoId: string): Promise<PainelDeGastos | FalhaGasto> {
    return this.gastos.excluir(userId, viagemId, gastoId);
  }

  async guardarRecibo(userId: string, viagemId: string, gastoId: string, bytes: Buffer, mime: string): Promise<PainelDeGastos | FalhaGasto> {
    if (!MIMES.has(mime) || bytes.length === 0 || bytes.length > LIMITE_BYTES) return 'recibo';
    const chave = `viagens/${viagemId}/recibo-${gastoId}-${randomUUID()}`;
    await this.arquivos.guardar(chave, bytes, mime);
    const anterior = await this.gastos.guardarRecibo(userId, viagemId, gastoId, chave, mime);
    if (
      anterior === 'ausente' ||
      anterior === 'semGasto' ||
      anterior === 'divisao' ||
      anterior === 'moeda' ||
      anterior === 'categoria' ||
      anterior === 'pessoa' ||
      anterior === 'data' ||
      anterior === 'cambio' ||
      anterior === 'recibo' ||
      anterior === 'acerto'
    ) {
      await this.arquivos.apagar(chave);
      return anterior;
    }
    if (anterior) await this.arquivos.apagar(anterior);
    return this.gastos.painel(userId, viagemId);
  }

  async recibo(userId: string, viagemId: string, gastoId: string): Promise<{ bytes: Buffer; mime: string } | FalhaGasto | 'recibo'> {
    const chave = await this.gastos.chaveDoRecibo(userId, viagemId, gastoId);
    if (
      chave === 'ausente' ||
      chave === 'semGasto' ||
      chave === 'divisao' ||
      chave === 'moeda' ||
      chave === 'categoria' ||
      chave === 'pessoa' ||
      chave === 'data' ||
      chave === 'cambio' ||
      chave === 'recibo' ||
      chave === 'acerto'
    ) {
      return chave;
    }
    if (!chave) return 'recibo';
    const arquivo = await this.arquivos.ler(chave);
    return arquivo ?? 'recibo';
  }

  acertar(userId: string, viagemId: string, payerId: string, receiverId: string, amount: number, currency: string): Promise<PainelDeGastos | FalhaGasto> {
    return this.gastos.acertar(userId, viagemId, payerId, receiverId, amount, currency.toUpperCase());
  }

  desfazerAcerto(userId: string, viagemId: string, acertoId: string): Promise<PainelDeGastos | FalhaGasto> {
    return this.gastos.desfazerAcerto(userId, viagemId, acertoId);
  }

  async exportarCsv(userId: string, viagemId: string): Promise<{ csv: string } | FalhaGasto> {
    const painel = await this.gastos.painel(userId, viagemId);
    if (typeof painel === 'string') return painel;
    const header = 'Data,Título,Categoria,Valor,Moeda,Pagador,Divisão';
    const linhas = painel.expenses.map((e) => {
      const divisao = e.splits.map((s) => `${s.displayName} (${s.shareAmount.toFixed(2)})`).join('; ');
      return [e.expenseDate ?? '', cel(e.title), cel(e.categoryName), e.amountOriginal.toFixed(2), e.currencyOriginal, cel(e.paidByName), cel(divisao)].join(',');
    });
    return { csv: [header, ...linhas].join('\r\n') };
  }

  /** Notifica demais membros da viagem (não o autor). */
  private async avisarGastoRelevante(userId: string, viagemId: string, entrada: EntradaDeGasto): Promise<void> {
    if (!this.avisos) return;
    const meta = await this.dados.query<{ title: string; nome: string; username: string | null }[]>(
      `SELECT t.title, coalesce(p.display_name, 'Alguém') AS nome, coalesce(p.username, '') AS username
       FROM travel.trips t
       LEFT JOIN identity.user_profiles p ON p.user_id = $2
       WHERE t.id = $1 AND t.deleted_at IS NULL`,
      [viagemId, userId],
    );
    if (!meta[0]) return;
    const membros = await this.dados.query<{ user_id: string }[]>(
      `SELECT DISTINCT u.user_id FROM (
         SELECT owner_user_id AS user_id FROM travel.trips WHERE id = $1
         UNION
         SELECT user_id FROM travel.trip_participants WHERE trip_id = $1 AND removed_at IS NULL AND user_id IS NOT NULL
       ) u
       WHERE u.user_id IS NOT NULL AND u.user_id <> $2`,
      [viagemId, userId],
    );
    const descricao =
      (entrada.title ?? entrada.description ?? `${entrada.amount} ${entrada.currency}`).trim().slice(0, 80) ||
      'um gasto';
    for (const m of membros) {
      await this.avisos.publicar(
        m.user_id,
        'expense.shared',
        { nome: meta[0].nome, descricao, viagem: meta[0].title },
        { tripId: viagemId, amount: String(entrada.amount), currency: entrada.currency, username: meta[0].username?.trim() || '' },
      );
    }
  }
}

function cel(v: string): string {
  return v.includes(',') || v.includes('"') || v.includes('\r') || v.includes('\n') ? `"${v.replace(/"/g, '""')}"` : v;
}

function preparar(entrada: EntradaDeGasto): Parameters<GastosRepositorio['criar']>[2] | 'divisao' {
  const splits = fecharDivisao(entrada.amount, entrada.splits);
  if (splits === 'divisao') return 'divisao';
  return {
    title: entrada.title,
    description: entrada.description,
    amount: entrada.amount,
    currency: entrada.currency.toUpperCase(),
    categoryId: entrada.categoryId,
    context: entrada.context,
    expenseDate: entrada.expenseDate,
    isEstimate: entrada.isEstimate,
    paidByParticipantId: entrada.paidByParticipantId,
    splits,
  };
}
