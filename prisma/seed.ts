// Datos de demo de Mintly. Se ejecuta con: npx prisma db seed
// Todo se guarda con upsert, así que se puede lanzar varias veces sin duplicar nada.

import 'dotenv/config';
import bcrypt from 'bcrypt';
import type { CardCondition, ReservationStatus } from '@prisma/client';
import { prisma } from '../src/config/db.js';
import { env } from '../src/config/env.js';
import { DEMO_USER_EMAIL, DEMO_PASSWORD } from '../src/config/demo.js';
import { fetchCard } from '../src/modules/cards/tcgdex.client.js';
import { toCardData } from '../src/modules/cards/cards.import.js';

// ─────────────────────────────────────────────
// Datos
// ─────────────────────────────────────────────

// Cartas de Darkness Ablaze (swsh3), el set que importa npm run import:cards
const CARD_IDS = [
  'swsh3-20', // Charizard VMAX
  'swsh3-19', // Charizard V
  'swsh3-117', // Eternatus VMAX
  'swsh3-116', // Eternatus V
  'swsh3-192', // Eternatus VMAX (arcoíris)
  'swsh3-115', // Grimmsnarl VMAX
  'swsh3-2', // Butterfree VMAX
  'swsh3-34', // Centiskorch VMAX
  'swsh3-144', // Salamence VMAX
  'swsh3-69', // Mew V
  'swsh3-104', // Crobat V
  'swsh3-105', // Darkrai
  'swsh3-88', // Tyranitar
  'swsh3-81', // Mimikyu
];

interface DemoShop {
  email: string;
  username: string;
  name: string;
  address: string;
  phone: string;
  openingHours: string;
  offers: { externalId: string; condition: CardCondition; price: number; stock: number }[];
}

const SHOPS: DemoShop[] = [
  {
    email: 'larios@mintly.test',
    username: 'tienda_larios',
    name: 'Cartas Larios',
    address: 'Calle Marqués de Larios 4',
    phone: '+34 952 000 101',
    openingHours: 'L-S 10:00-14:00 y 17:00-21:00',
    offers: [
      { externalId: 'swsh3-20', condition: 'NEAR_MINT', price: 24.95, stock: 2 },
      { externalId: 'swsh3-19', condition: 'MINT', price: 9.5, stock: 1 },
      { externalId: 'swsh3-117', condition: 'NEAR_MINT', price: 6.9, stock: 3 },
      { externalId: 'swsh3-69', condition: 'EXCELLENT', price: 4.5, stock: 2 },
      { externalId: 'swsh3-81', condition: 'NEAR_MINT', price: 0.5, stock: 5 },
    ],
  },
  {
    email: 'teatinos@mintly.test',
    username: 'tienda_teatinos',
    name: 'Teatinos TCG',
    address: 'Bulevar Louis Pasteur 23',
    phone: '+34 952 000 202',
    openingHours: 'L-V 17:00-21:30, S 10:30-14:00',
    offers: [
      { externalId: 'swsh3-20', condition: 'EXCELLENT', price: 21, stock: 1 },
      { externalId: 'swsh3-192', condition: 'NEAR_MINT', price: 39.9, stock: 1 },
      { externalId: 'swsh3-115', condition: 'NEAR_MINT', price: 3.5, stock: 2 },
      { externalId: 'swsh3-144', condition: 'GOOD', price: 2.5, stock: 2 },
      { externalId: 'swsh3-104', condition: 'NEAR_MINT', price: 3.95, stock: 4 },
    ],
  },
  {
    email: 'elpalo@mintly.test',
    username: 'tienda_elpalo',
    name: 'La Guarida de El Palo',
    address: 'Avenida Juan Sebastián Elcano 120',
    phone: '+34 952 000 303',
    openingHours: 'M-S 11:00-14:00 y 18:00-21:00',
    offers: [
      { externalId: 'swsh3-116', condition: 'NEAR_MINT', price: 2.9, stock: 2 },
      { externalId: 'swsh3-2', condition: 'NEAR_MINT', price: 3.5, stock: 3 },
      { externalId: 'swsh3-34', condition: 'PLAYED', price: 1.5, stock: 1 },
      { externalId: 'swsh3-105', condition: 'NEAR_MINT', price: 1.2, stock: 3 },
      { externalId: 'swsh3-88', condition: 'EXCELLENT', price: 1.5, stock: 2 },
    ],
  },
];

// Colección del usuario de demo: la que enseña Mi colección en el inicio de la web
const DEMO_COLLECTION: { externalId: string; condition: CardCondition; quantity: number }[] = [
  { externalId: 'swsh3-20', condition: 'NEAR_MINT', quantity: 1 },
  { externalId: 'swsh3-19', condition: 'MINT', quantity: 1 },
  { externalId: 'swsh3-192', condition: 'MINT', quantity: 1 },
  { externalId: 'swsh3-117', condition: 'EXCELLENT', quantity: 2 },
  { externalId: 'swsh3-115', condition: 'NEAR_MINT', quantity: 1 },
  { externalId: 'swsh3-69', condition: 'NEAR_MINT', quantity: 1 },
  { externalId: 'swsh3-104', condition: 'GOOD', quantity: 1 },
  { externalId: 'swsh3-81', condition: 'PLAYED', quantity: 3 },
];

// Reservas del usuario de demo, una de cada estado. hoursAgo es cuándo se hizo:
// la de 72 horas está activa pero ya ha caducado, así que la API la enseña como EXPIRED
const DEMO_RESERVATIONS: {
  code: string;
  shopName: string;
  externalId: string;
  condition: CardCondition;
  status: ReservationStatus;
  hoursAgo: number;
}[] = [
  { code: 'MNT-DEMA', shopName: 'Cartas Larios', externalId: 'swsh3-20', condition: 'NEAR_MINT', status: 'ACTIVE', hoursAgo: 2 },
  { code: 'MNT-DEMB', shopName: 'Teatinos TCG', externalId: 'swsh3-192', condition: 'NEAR_MINT', status: 'ACTIVE', hoursAgo: 72 },
  { code: 'MNT-DEMC', shopName: 'La Guarida de El Palo', externalId: 'swsh3-105', condition: 'NEAR_MINT', status: 'PICKED_UP', hoursAgo: 30 },
  { code: 'MNT-DEMD', shopName: 'Cartas Larios', externalId: 'swsh3-69', condition: 'EXCELLENT', status: 'CANCELLED', hoursAgo: 20 },
];

// ─────────────────────────────────────────────
// Ejecución
// ─────────────────────────────────────────────

try {
  // 1. Cartas: se traen de TCGdex con su precio de Cardmarket
  console.log('Cartas de TCGdex...');
  for (const externalId of CARD_IDS) {
    const data = toCardData(await fetchCard(externalId));
    await prisma.card.upsert({
      where: { externalId },
      update: data,
      create: data,
    });
  }
  console.log(`  ${CARD_IDS.length} cartas guardadas`);

  // Todas las cuentas de demo tienen la misma contraseña
  const passwordHash = await bcrypt.hash(DEMO_PASSWORD, env.BCRYPT_SALT_ROUNDS);

  // 2. Tiendas: la cuenta, la tienda y sus ofertas
  console.log('Tiendas y ofertas...');
  for (const demoShop of SHOPS) {
    const user = await prisma.user.upsert({
      where: { email: demoShop.email },
      update: { username: demoShop.username, role: 'SHOP', passwordHash },
      create: { email: demoShop.email, username: demoShop.username, role: 'SHOP', passwordHash },
    });

    const shopData = {
      name: demoShop.name,
      city: 'Málaga',
      address: demoShop.address,
      email: demoShop.email,
      phone: demoShop.phone,
      openingHours: demoShop.openingHours,
      active: true,
    };
    const shop = await prisma.shop.upsert({
      where: { userId: user.id },
      update: shopData,
      create: { ...shopData, userId: user.id },
    });

    for (const demoOffer of demoShop.offers) {
      const card = await prisma.card.findUniqueOrThrow({
        where: { externalId: demoOffer.externalId },
      });

      // Offer no tiene ningún campo único, así que no se puede usar upsert:
      // se busca a mano por tienda, carta y estado
      const existing = await prisma.offer.findFirst({
        where: { shopId: shop.id, cardId: card.id, condition: demoOffer.condition },
      });

      if (existing) {
        await prisma.offer.update({
          where: { id: existing.id },
          data: { price: demoOffer.price, stock: demoOffer.stock, active: true },
        });
      } else {
        await prisma.offer.create({
          data: {
            shopId: shop.id,
            cardId: card.id,
            condition: demoOffer.condition,
            price: demoOffer.price,
            stock: demoOffer.stock,
          },
        });
      }
    }
    console.log(`  ${shop.name}: ${demoShop.offers.length} ofertas`);
  }

  // 3. Usuario de demo y su colección
  console.log('Usuario de demo...');
  const demoUser = await prisma.user.upsert({
    where: { email: DEMO_USER_EMAIL },
    update: { username: 'coleccionista_demo', role: 'CLIENT', passwordHash },
    create: { email: DEMO_USER_EMAIL, username: 'coleccionista_demo', role: 'CLIENT', passwordHash },
  });

  for (const item of DEMO_COLLECTION) {
    const card = await prisma.card.findUniqueOrThrow({
      where: { externalId: item.externalId },
    });

    await prisma.collectionItem.upsert({
      where: { userId_cardId_condition: { userId: demoUser.id, cardId: card.id, condition: item.condition } },
      update: { quantity: item.quantity },
      create: { userId: demoUser.id, cardId: card.id, condition: item.condition, quantity: item.quantity },
    });
  }
  console.log(`  ${DEMO_USER_EMAIL}: ${DEMO_COLLECTION.length} cartas en la colección`);

  // 4. Reservas del usuario de demo
  console.log('Reservas de demo...');
  for (const demoReservation of DEMO_RESERVATIONS) {
    const offer = await prisma.offer.findFirstOrThrow({
      where: {
        shop: { name: demoReservation.shopName },
        card: { externalId: demoReservation.externalId },
        condition: demoReservation.condition,
      },
    });

    // La fecha se calcula cada vez, así la activa vuelve a tener 2 horas al relanzar el seed
    const createdAt = new Date(Date.now() - demoReservation.hoursAgo * 60 * 60 * 1000);
    const pickedUpAt = demoReservation.status === 'PICKED_UP' ? new Date(createdAt.getTime() + 3 * 60 * 60 * 1000) : null;

    const data = {
      userId: demoUser.id,
      offerId: offer.id,
      status: demoReservation.status,
      createdAt,
      pickedUpAt,
    };

    await prisma.reservation.upsert({
      where: { code: demoReservation.code },
      update: data,
      create: { ...data, code: demoReservation.code },
    });
  }
  console.log(`  ${DEMO_RESERVATIONS.length} reservas`);

  console.log('Seed terminado');
} catch (err) {
  console.error('Error en el seed:', err);
  process.exitCode = 1;
} finally {
  await prisma.$disconnect();
}
