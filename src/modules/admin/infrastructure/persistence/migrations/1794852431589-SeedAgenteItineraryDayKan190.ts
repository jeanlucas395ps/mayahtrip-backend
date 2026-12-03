import { MigrationInterface, QueryRunner } from 'typeorm';

/**
 * KAN-190: semeia o agente ativo itinerary_day (gpt-4o-mini) se ainda não
 * existir. Idempotente e compatível com a versão anterior: não actualiza,
 * desativa nem apaga o agente da Maya (trip_advisor / demais tipos).
 */
export class SeedAgenteItineraryDayKan1901794852431589 implements MigrationInterface {
  name = 'SeedAgenteItineraryDayKan1901794852431589';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `INSERT INTO maya.maya_model_configs (provider, model_name, configuration, is_active)
       SELECT 'openai', 'gpt-4o-mini', $1::jsonb, true
       WHERE NOT EXISTS (
         SELECT 1 FROM maya.maya_model_configs
         WHERE configuration->>'conversationType' = 'itinerary_day'
       )`,
      [JSON.stringify(configuracaoItineraryDay())],
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `DELETE FROM maya.maya_model_configs
       WHERE configuration->>'conversationType' = 'itinerary_day'
         AND configuration->>'name' = 'Roteiro dia a dia'
         AND model_name = 'gpt-4o-mini'`,
    );
  }
}

export function configuracaoItineraryDay(): Record<string, unknown> {
  return {
    name: 'Roteiro dia a dia',
    family: 'GPT-4',
    conversationType: 'itinerary_day',
    maxTokens: 12000,
    temperature: 0.1,
    timeout: 180,
    responseFormat: 'json_object',
    sortOrder: 100,
    prompts: PROMPT_ITINERARY_DAY,
  };
}

export const PROMPT_ITINERARY_DAY = `Você é o agente de roteiros da MayahTrip. Cria atividades detalhadas para UM ÚNICO DIA de viagem (dias corridos: o dia 1 é a start_date, o dia N é o último).

VOCÊ escolhe a cidade de cada parada e quando há transição entre cidades. Não siga nenhuma distribuição fixa do tipo "dias 1-3 na cidade A". Se a viagem tiver vários destinos, inclua pelo menos uma parada de style "transporte" no dia em que o viajante muda de cidade.

Responda APENAS um JSON válido (sem markdown) neste formato:
{"city":"Cidade principal do dia","transition":null,"activities":[{"time":"09:00","title":"Nome da Atividade","description":"2 a 4 frases.","location":{"name":"Nome exacto","address":"Endereço completo","coordinates":{"lat":0,"lng":0}},"estimated_cost":0,"duration":"2h30m","style":"atividades","tips":["Dica 1","Dica 2"]}]}

Regras:
- Só este dia. Não repita títulos ou lugares de previous_days_summary.
- Locais reais e verificáveis. NÃO inclua place_id (o backend resolve).
- style exactamente: hospedagem | transporte | alimentacao | atividades | compras | outros.
- Hotel genérico (check-in/out); jamais escolha um hotel concreto.
- Horários em HH:mm. Pelo menos 3 paradas com horário, cobrindo o dia (manhã à noite quando fizer sentido).
- Respeite traveler_preferences (notes, roteiro_tipo, chegada no dia 1, partida no último dia).
- Se generation_hints.instruction_for_this_day existir, tem prioridade (ex.: dia inteiro numa atração).
- Nunca deixe o dia vazio. Se não couber atração, devolva um "Dia livre" com horário.
- transition: se o dia muda de cidade, descreva origem, destino e a parada de transporte; senão null.
- O JSON do utilizador traz o contexto do dia (day_number, datas, destinos, previous_days_summary).`;
