import { Inject, Injectable } from '@nestjs/common';
import { FalhaMala, ItemMalaEditado, ItemMalaNovo, MALA, MalaRepositorio, MalasLidas } from '../domain/mala.port';
import { impressaoDaMala, sugerirMala, SugestaoMala } from '../domain/sugerir-mala';

export interface EntradaDeItem {
  name: string;
  quantity?: number;
  notes?: string;
  isPacked?: boolean;
}

@Injectable()
export class MalaUseCase {
  constructor(@Inject(MALA) private readonly malas: MalaRepositorio) {}

  listar(userId: string, viagemId: string): Promise<MalasLidas | 'ausente'> {
    return this.malas.listar(userId, viagemId);
  }

  async sugerir(userId: string, viagemId: string): Promise<{ items: SugestaoMala[] } | 'ausente'> {
    const contexto = await this.malas.contexto(userId, viagemId);
    if (contexto === 'ausente') return 'ausente';
    const impressao = impressaoDaMala(contexto);
    const cache = await this.malas.lerCacheSugestoes(viagemId);
    if (cache?.fingerprint === impressao && Array.isArray(cache.items) && cache.items.length > 0) {
      return { items: cache.items };
    }
    const items = sugerirMala(contexto);
    await this.malas.gravarCacheSugestoes(viagemId, impressao, items);
    return { items };
  }

  listarComoAdmin(viagemId: string): Promise<MalasLidas | 'ausente'> {
    return this.malas.listarComoAdmin(viagemId);
  }

  adicionar(userId: string, viagemId: string, participanteId: string, entrada: EntradaDeItem): Promise<MalasLidas | FalhaMala> {
    const item = itemNovo(entrada);
    if (!item) return Promise.resolve('sumido');
    return this.malas.adicionar(userId, viagemId, participanteId, item);
  }

  adicionarLote(userId: string, viagemId: string, participanteId: string, entradas: EntradaDeItem[]): Promise<MalasLidas | FalhaMala> {
    const vistos = new Set<string>();
    const itens: ItemMalaNovo[] = [];
    for (const entrada of entradas) {
      const item = itemNovo(entrada);
      if (!item) continue;
      const chave = item.name.toLowerCase();
      if (vistos.has(chave)) continue;
      vistos.add(chave);
      itens.push(item);
    }
    if (itens.length === 0) return Promise.resolve('sumido');
    return this.malas.adicionarLote(userId, viagemId, participanteId, itens);
  }

  marcar(userId: string, viagemId: string, itemId: string, packed: boolean): Promise<MalasLidas | FalhaMala> {
    return this.malas.marcar(userId, viagemId, itemId, packed);
  }

  editar(userId: string, viagemId: string, itemId: string, entrada: EntradaDeItem): Promise<MalasLidas | FalhaMala> {
    const item = fechar(entrada);
    if (!item) return Promise.resolve('sumido');
    return this.malas.editar(userId, viagemId, itemId, item);
  }

  remover(userId: string, viagemId: string, itemId: string): Promise<MalasLidas | FalhaMala> {
    return this.malas.remover(userId, viagemId, itemId);
  }

  esvaziar(userId: string, viagemId: string, participanteId: string): Promise<MalasLidas | FalhaMala> {
    return this.malas.esvaziar(userId, viagemId, participanteId);
  }

  definirVistantes(userId: string, viagemId: string, participanteId: string, vistantes: string[]): Promise<MalasLidas | FalhaMala> {
    return this.malas.definirVistantes(userId, viagemId, participanteId, vistantes);
  }
}

function itemNovo(entrada: EntradaDeItem): ItemMalaNovo | null {
  const nome = entrada.name.trim();
  if (!nome) return null;
  return { name: nome, quantity: entrada.quantity ?? 1, notes: entrada.notes?.trim() || null };
}

function fechar(entrada: EntradaDeItem): ItemMalaEditado | null {
  const nome = entrada.name.trim();
  if (!nome || entrada.isPacked === undefined) return null;
  return { name: nome, quantity: entrada.quantity ?? 1, notes: entrada.notes?.trim() || null, isPacked: entrada.isPacked };
}
