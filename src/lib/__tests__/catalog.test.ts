import { describe,it,expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { catalogSql } from '../../../scripts/catalog';
import {parsePath} from '../routeData';

describe('Contract client / server',()=>{
 it('catalogul și pragurile sunt actualizate în SQL',()=>{
  const expected=catalogSql();
  expect(readFileSync('supabase/functions-core.sql','utf8')).toContain(expected);
  expect(readFileSync('supabase/migrations/sync_game_catalog.sql','utf8')).toBe(expected);
 });
 it('un nivel cu sufix invalid nu pornește cronometrul',()=>{
  expect(parsePath('/calcul-rapid/1a')?.view).toBe('pick');
 });
});
