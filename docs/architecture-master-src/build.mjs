import console from 'node:console';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { writeHtml } from '@dloizides/arch-diagram/node';
import { W, H, regions, nodes, flows, page, theme, routing } from './model.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const result = writeHtml({ width: W, height: H, regions, nodes, flows, page, theme, routing }, join(here, '..', 'architecture-master.html'));
console.log(JSON.stringify(result));
