import 'reflect-metadata';
import { plainToInstance } from 'class-transformer';
import { validate } from 'class-validator';
import { describe, expect, it } from 'vitest';
import { ParadaDto } from './roteiro.dto';

describe('KAN-230', () => {
  it('aceita uma parada de hospedagem sem lugar de catálogo', async () => {
    const dto = plainToInstance(ParadaDto, { title: 'Hotel Artemide', sortOrder: 0, kind: 'lodging', startTime: '15:00' });
    expect(await validate(dto)).toEqual([]);
  });
});
