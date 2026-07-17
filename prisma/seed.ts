import "dotenv/config";
import { PrismaClient } from "../src/generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import bcrypt from "bcryptjs";
import { nanoid } from "nanoid";

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL });
const prisma = new PrismaClient({ adapter });

const FIRST_NAMES = [
  "Ana", "Bruno", "Carla", "Diego", "Elisa", "Fábio", "Gabriela", "Hugo",
  "Isabela", "João", "Karina", "Lucas", "Mariana", "Nicolas", "Otávio",
];
const LAST_NAMES = [
  "Silva", "Souza", "Oliveira", "Santos", "Pereira", "Costa", "Rodrigues",
  "Almeida", "Nascimento", "Lima", "Araújo", "Fernandes", "Carvalho",
];
const VEHICLE_MODELS = [
  "Onix 1.0 LT 2021", "HB20 1.0 Sense 2020", "Gol 1.6 MSI 2019", "Strada Working 1.4 2018",
  "Civic EXL 2.0 2017", "Corolla XEi 2.0 2020", "Kwid Zen 1.0 2022", "Argo Drive 1.3 2021",
  "Cronos Drive 1.3 2020", "Renegade Sport 1.8 2019", "Compass Longitude 2.0 2021",
  "Duster Expression 1.6 2020", "Sandero Zen 1.0 2019", "Logan Zen 1.0 2020",
  "Voyage 1.6 2018", "Uno Attractive 1.0 2017", "Mobi Like 1.0 2020", "Polo TSI 2021",
  "Virtus GTS 2020", "Creta Prestige 2022",
];
const LEAD_STAGES = [
  "CONTATO_REALIZADO", "INTERACAO", "COTACAO", "NEGOCIACAO", "FECHAMENTO", "PENDENCIA", "VISTORIA", "ATIVO",
] as const;

function pick<T>(arr: readonly T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}
function randomBetween(min: number, max: number) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}
function randomPlate() {
  const letters = Array.from({ length: 3 }, () => String.fromCharCode(65 + randomBetween(0, 25))).join("");
  return `${letters}${randomBetween(0, 9)}${String.fromCharCode(65 + randomBetween(0, 25))}${randomBetween(10, 99)}`;
}

async function main() {
  console.log("Seeding database...");

  await prisma.$transaction([
    prisma.leadActivity.deleteMany(),
    prisma.dailyLog.deleteMany(),
    prisma.agendaEvent.deleteMany(),
    prisma.notification.deleteMany(),
    prisma.announcement.deleteMany(),
    prisma.document.deleteMany(),
    prisma.trainingProgress.deleteMany(),
    prisma.training.deleteMany(),
    prisma.achievement.deleteMany(),
    prisma.approvalRequest.deleteMany(),
    prisma.auditLog.deleteMany(),
    prisma.lead.deleteMany(),
    prisma.goal.deleteMany(),
    prisma.passwordResetToken.deleteMany(),
    prisma.systemSetting.deleteMany(),
  ]);
  await prisma.user.deleteMany();
  await prisma.team.deleteMany();

  const passwordHash = await bcrypt.hash("Senha@123", 12);

  const admin = await prisma.user.create({
    data: {
      name: "Vinícius Graeff",
      email: "admin@dashboard.com",
      passwordHash,
      role: "ADMIN",
      position: "Administrador do Sistema",
      status: "ACTIVE",
      admissionDate: new Date("2022-01-10"),
      avatarUrl: null,
      executiveCode: nanoid(8),
      affiliateCode: nanoid(8),
    },
  });

  const teamNames = ["Equipe Norte", "Equipe Sul"];
  const teams = [];
  for (const name of teamNames) {
    teams.push(await prisma.team.create({ data: { name } }));
  }

  const managers = [];
  for (let i = 0; i < teams.length; i++) {
    const first = pick(FIRST_NAMES);
    const last = pick(LAST_NAMES);
    const manager = await prisma.user.create({
      data: {
        name: `${first} ${last}`,
        email: `gestor${i + 1}@dashboard.com`,
        passwordHash,
        role: "GESTOR",
        position: "Gestor de Proteção Veicular",
        status: "ACTIVE",
        admissionDate: new Date(`2022-0${i + 2}-15`),
        teamId: teams[i].id,
        executiveCode: nanoid(8),
        affiliateCode: nanoid(8),
      },
    });
    await prisma.team.update({ where: { id: teams[i].id }, data: { managerId: manager.id } });
    managers.push(manager);
  }

  const collaborators = [];
  for (let t = 0; t < teams.length; t++) {
    for (let i = 0; i < 6; i++) {
      const first = pick(FIRST_NAMES);
      const last = pick(LAST_NAMES);
      const user = await prisma.user.create({
        data: {
          name: `${first} ${last}`,
          email: `colaborador${t * 6 + i + 1}@dashboard.com`,
          passwordHash,
          role: "COLABORADOR",
          position: "Consultor(a) de Proteção Veicular",
          status: Math.random() > 0.1 ? "ACTIVE" : "INACTIVE",
          admissionDate: new Date(2023, randomBetween(0, 11), randomBetween(1, 28)),
          commissionRate: 0.08 + Math.random() * 0.05,
          teamId: teams[t].id,
          managerId: managers[t].id,
          executiveCode: nanoid(8),
          affiliateCode: nanoid(8),
        },
      });
      collaborators.push(user);
    }
  }

  const allSellers = [...managers, ...collaborators];
  const now = new Date();

  for (const seller of allSellers) {
    const team = teams.find((tm) => tm.id === seller.teamId) ?? null;
    const leadsCount = randomBetween(20, 45);

    for (let i = 0; i < leadsCount; i++) {
      const daysAgo = randomBetween(0, 89);
      const createdAt = new Date(now.getTime() - daysAgo * 24 * 60 * 60 * 1000);
      const stage = pick(LEAD_STAGES);
      const lost = stage !== "ATIVO" && Math.random() < 0.15;
      const originalValue = randomBetween(120, 480);
      const amount = Math.round(originalValue * (0.75 + Math.random() * 0.2));
      const stageEnteredAt = new Date(createdAt.getTime() + randomBetween(0, 5) * 24 * 60 * 60 * 1000);
      const lastInteractionAt = new Date(stageEnteredAt.getTime() + randomBetween(0, 3) * 24 * 60 * 60 * 1000);

      await prisma.lead.create({
        data: {
          userId: seller.id,
          teamId: team?.id,
          clientName: `${pick(FIRST_NAMES)} ${pick(LAST_NAMES)}`,
          clientPhone: `(${randomBetween(11, 89)}) 9${randomBetween(1000, 9999)}-${randomBetween(1000, 9999)}`,
          vehicleModel: pick(VEHICLE_MODELS),
          plate: randomPlate(),
          originalValue,
          amount,
          stage,
          lost,
          lostReason: lost ? pick(["Cliente desistiu", "Fechou com concorrente", "Sem retorno", "Valor fora do orçamento"]) : null,
          source: pick(["MANUAL", "EXECUTIVE_LINK", "AFFILIATE_LINK", "IMPORT"] as const),
          stageEnteredAt,
          lastInteractionAt,
          closedAt: stage === "ATIVO" || lost ? stageEnteredAt : null,
          createdAt,
        },
      });
    }

    // Lançamentos diários dos últimos 14 dias
    for (let d = 0; d < 14; d++) {
      const date = new Date(now.getFullYear(), now.getMonth(), now.getDate() - d);
      await prisma.dailyLog.create({
        data: {
          userId: seller.id,
          date,
          quotesCount: randomBetween(0, 8),
          salesCount: randomBetween(0, 3),
          activationsCount: randomBetween(0, 2),
        },
      });
    }
  }

  const year = now.getFullYear();
  const month = now.getMonth() + 1;
  for (const team of teams) {
    await prisma.goal.create({
      data: { period: "MONTHLY", year, month, targetAmount: 18000, teamId: team.id },
    });
    await prisma.goal.create({
      data: { period: "YEARLY", year, targetAmount: 200000, teamId: team.id },
    });
  }
  for (const seller of allSellers) {
    await prisma.goal.create({
      data: { period: "MONTHLY", year, month, targetAmount: randomBetween(2000, 5000), userId: seller.id },
    });
  }

  await prisma.announcement.create({
    data: {
      authorId: admin.id,
      title: "Bem-vindos ao Nexus",
      body: "A partir de hoje, todo o funil de leads, cotações e ativações de proteção veicular estará centralizado aqui. Qualquer dúvida, procure seu gestor.",
      priority: "HIGH",
    },
  });
  for (const manager of managers) {
    await prisma.announcement.create({
      data: {
        authorId: manager.id,
        title: "Reunião semanal de alinhamento",
        body: "Nossa reunião de alinhamento acontecerá toda segunda-feira às 9h. Participação obrigatória.",
        priority: "NORMAL",
        teamId: teams.find((t) => t.managerId === manager.id)?.id,
      },
    });
  }

  for (const user of collaborators.slice(0, 8)) {
    await prisma.notification.create({
      data: {
        userId: user.id,
        type: "GOAL",
        title: "Você atingiu 80% da sua meta mensal!",
        body: "Continue assim, faltam poucas ativações para bater a meta do mês.",
      },
    });
    await prisma.notification.create({
      data: {
        userId: user.id,
        type: "ANNOUNCEMENT",
        title: "Novo comunicado disponível",
        body: "Confira o mural de avisos para novidades da equipe.",
      },
    });
  }

  const achievementsPool = [
    { title: "Consultor do Mês", description: "Maior volume de ativações do mês", icon: "trophy" },
    { title: "Meta Batida", description: "Atingiu 100% da meta mensal", icon: "target" },
    { title: "Fechamento Relâmpago", description: "Ativou 5 planos em uma semana", icon: "zap" },
  ];
  for (const user of collaborators.slice(0, 10)) {
    const ach = pick(achievementsPool);
    await prisma.achievement.create({ data: { userId: user.id, ...ach } });
  }

  for (const user of collaborators.slice(0, 3)) {
    await prisma.approvalRequest.create({
      data: {
        requesterId: user.id,
        type: "Desconto especial",
        description: "Solicito aprovação para conceder 10% de desconto na mensalidade para cliente indicado.",
        status: "PENDING",
      },
    });
  }

  const training = await prisma.training.create({
    data: {
      title: "Fundamentos de Proteção Veicular",
      description: "Treinamento sobre técnicas de venda consultiva e vistoria para o time comercial.",
      url: "https://example.com/treinamentos/protecao-veicular",
    },
  });
  for (const user of collaborators.slice(0, 5)) {
    await prisma.trainingProgress.create({
      data: { userId: user.id, trainingId: training.id, completed: Math.random() > 0.4, completedAt: Math.random() > 0.4 ? new Date() : null },
    });
  }

  for (const team of teams) {
    for (let week = 0; week < 4; week++) {
      const date = new Date(now);
      date.setDate(date.getDate() - now.getDay() + 1 + week * 7);
      date.setHours(9, 0, 0, 0);
      await prisma.agendaEvent.create({
        data: { title: "Reunião semanal de alinhamento", description: "Alinhamento de metas e pipeline da equipe.", date, teamId: team.id },
      });
    }
  }
  for (const user of collaborators.slice(0, 6)) {
    const date = new Date(now);
    date.setDate(date.getDate() + randomBetween(1, 10));
    date.setHours(randomBetween(9, 17), 0, 0, 0);
    await prisma.agendaEvent.create({
      data: { title: "Vistoria agendada", description: "Vistoria veicular para ativação do plano.", date, userId: user.id },
    });
  }

  await prisma.auditLog.create({
    data: { actorId: admin.id, action: "CREATE", entity: "User", entityId: admin.id, details: "Usuário administrador inicial criado via seed." },
  });

  await prisma.systemSetting.createMany({
    data: [
      { key: "company_name", value: "Nexus Proteção Veicular" },
      { key: "default_commission_rate", value: "0.08" },
    ],
  });

  console.log("Seed concluído.");
  console.log("Login admin: admin@dashboard.com / Senha@123");
  console.log("Login gestor: gestor1@dashboard.com / Senha@123");
  console.log("Login colaborador: colaborador2@dashboard.com / Senha@123");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
