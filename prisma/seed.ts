import "dotenv/config";
import { PrismaClient } from "../src/generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import bcrypt from "bcryptjs";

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
const PRODUCTS = ["Plano Starter", "Plano Pro", "Plano Enterprise", "Add-on Suporte", "Add-on Analytics"];
const STAGES = ["LEAD", "CONTATO", "PROPOSTA", "NEGOCIACAO", "GANHO", "PERDIDO"] as const;

function pick<T>(arr: readonly T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}
function randomBetween(min: number, max: number) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

async function main() {
  console.log("Seeding database...");

  await prisma.$transaction([
    prisma.agendaEvent.deleteMany(),
    prisma.notification.deleteMany(),
    prisma.announcement.deleteMany(),
    prisma.document.deleteMany(),
    prisma.trainingProgress.deleteMany(),
    prisma.training.deleteMany(),
    prisma.achievement.deleteMany(),
    prisma.approvalRequest.deleteMany(),
    prisma.auditLog.deleteMany(),
    prisma.sale.deleteMany(),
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
        position: "Gestor Comercial",
        status: "ACTIVE",
        admissionDate: new Date(`2022-0${i + 2}-15`),
        teamId: teams[i].id,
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
          position: "Vendedor(a)",
          status: Math.random() > 0.1 ? "ACTIVE" : "INACTIVE",
          admissionDate: new Date(2023, randomBetween(0, 11), randomBetween(1, 28)),
          commissionRate: 0.03 + Math.random() * 0.03,
          teamId: teams[t].id,
          managerId: managers[t].id,
        },
      });
      collaborators.push(user);
    }
  }

  const allSellers = [...managers, ...collaborators];
  const now = new Date();
  for (const seller of allSellers) {
    const team = teams.find((tm) => tm.id === seller.teamId) ?? null;
    const salesCount = randomBetween(15, 40);
    for (let i = 0; i < salesCount; i++) {
      const daysAgo = randomBetween(0, 89);
      const createdAt = new Date(now.getTime() - daysAgo * 24 * 60 * 60 * 1000);
      const stage = pick(STAGES);
      await prisma.sale.create({
        data: {
          userId: seller.id,
          teamId: team?.id,
          clientName: `${pick(FIRST_NAMES)} ${pick(LAST_NAMES)} ${pick(["Ltda", "ME", "S.A.", ""])}`.trim(),
          product: pick(PRODUCTS),
          amount: randomBetween(800, 15000),
          stage,
          closedAt: stage === "GANHO" || stage === "PERDIDO" ? createdAt : null,
          createdAt,
        },
      });
    }
  }

  const year = now.getFullYear();
  const month = now.getMonth() + 1;
  for (const team of teams) {
    await prisma.goal.create({
      data: { period: "MONTHLY", year, month, targetAmount: 120000, teamId: team.id },
    });
    await prisma.goal.create({
      data: { period: "YEARLY", year, targetAmount: 1200000, teamId: team.id },
    });
  }
  for (const seller of allSellers) {
    await prisma.goal.create({
      data: { period: "MONTHLY", year, month, targetAmount: randomBetween(15000, 30000), userId: seller.id },
    });
  }

  await prisma.announcement.create({
    data: {
      authorId: admin.id,
      title: "Bem-vindos ao novo Dashboard Comercial",
      body: "A partir de hoje, todos os indicadores de vendas, metas e comissões estarão centralizados aqui. Qualquer dúvida, procure seu gestor.",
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
        body: "Continue assim, faltam poucos negócios para bater a meta do mês.",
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
    { title: "Vendedor do Mês", description: "Maior volume de vendas do mês", icon: "trophy" },
    { title: "Meta Batida", description: "Atingiu 100% da meta mensal", icon: "target" },
    { title: "Fechamento Relâmpago", description: "Fechou 5 negócios em uma semana", icon: "zap" },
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
        description: "Solicito aprovação para conceder 15% de desconto em proposta para cliente estratégico.",
        status: "PENDING",
      },
    });
  }

  const training = await prisma.training.create({
    data: {
      title: "Fundamentos de Negociação Consultiva",
      description: "Treinamento sobre técnicas modernas de negociação consultiva para o time comercial.",
      url: "https://example.com/treinamentos/negociacao-consultiva",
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
      data: { title: "Follow-up com cliente", description: "Retorno de proposta comercial em aberto.", date, userId: user.id },
    });
  }

  await prisma.auditLog.create({
    data: { actorId: admin.id, action: "CREATE", entity: "User", entityId: admin.id, details: "Usuário administrador inicial criado via seed." },
  });

  await prisma.systemSetting.createMany({
    data: [
      { key: "company_name", value: "Dashboard Premium Corp" },
      { key: "default_commission_rate", value: "0.03" },
    ],
  });

  console.log("Seed concluído.");
  console.log("Login admin: admin@dashboard.com / Senha@123");
  console.log("Login gestor: gestor1@dashboard.com / Senha@123");
  console.log("Login colaborador: colaborador1@dashboard.com / Senha@123");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
