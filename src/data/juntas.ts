import type { Junta } from '../atlas/pose';
export interface InfoJunta { id: Junta | 'pescoco'; nome: string; max: number; dica: string; motor: RegExp }
/** Movimento de cada controle e os músculos que o produzem (agonistas da flexão). */
export const INFO_JUNTAS: InfoJunta[] = [
  { id: 'cotovelo', nome: 'Cotovelo', max: 140, dica: 'Bíceps, braquial e braquiorradial', motor: /biceps brachii|brachialis|brachioradialis/i },
  { id: 'ombro', nome: 'Ombro', max: 90, dica: 'Deltoide anterior, peitoral e coracobraquial', motor: /clavicular part of (left|right) (deltoid|pectoralis)|coracobrachialis|biceps brachii/i },
  { id: 'punho', nome: 'Punho', max: 70, dica: 'Flexores do antebraço', motor: /flexor carpi|palmaris longus|flexor digitorum (superficialis|profundus)/i },
  { id: 'quadril', nome: 'Quadril', max: 90, dica: 'Iliopsoas, reto femoral e sartório', motor: /psoas major|iliacus|rectus femoris|sartorius|tensor fasciae/i },
  { id: 'joelho', nome: 'Joelho', max: 130, dica: 'Isquiotibiais e gastrocnêmio', motor: /biceps femoris|semitendinosus|semimembranosus|gastrocnemius|popliteus/i },
  { id: 'tornozelo', nome: 'Tornozelo', max: 45, dica: 'Panturrilha: gastrocnêmio e sóleo', motor: /gastrocnemius|soleus|plantaris|tibialis posterior/i },
  { id: 'pescoco', nome: 'Pescoço', max: 40, dica: 'Esternocleidomastóideo e escalenos', motor: /sternocleidomastoid|longus (colli|capitis)|scalen/i },
];
