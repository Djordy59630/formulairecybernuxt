import { DataSource, EntitySchema } from 'typeorm'

// Définir les entités sans décorateurs - compatible avec Vite
export const UserEntity = new EntitySchema({
  name: 'User',
  tableName: 'users',
  columns: {
    id: {
      type: Number,
      primary: true,
      generated: true,
    },
    email: {
      type: String,
      unique: true,
    },
    name: {
      type: String,
    },
    password: {
      type: String,
    },
    role: {
      type: String,
      default: 'user',
    },
    createdAt: {
      type: 'timestamp',
      createDate: true,
    },
  },
})

export const SessionEntity = new EntitySchema({
  name: 'Session',
  tableName: 'sessions',
  columns: {
    id: {
      type: Number,
      primary: true,
      generated: true,
    },
    name: {
      type: String,
    },
    code: {
      type: String,
      unique: true,
    },
    currentQuestion: {
      type: Number,
      default: 0,
    },
    questionPhase: {
      type: String,
      default: 'answer',
    },
    status: {
      type: String,
      default: 'waiting',
    },
    adminId: {
      type: Number,
    },
    createdAt: {
      type: 'timestamp',
      createDate: true,
    },
  },
  relations: {
    admin: {
      type: 'many-to-one',
      target: 'User',
      joinColumn: { name: 'adminId' },
    },
  },
})

export const QuestionEntity = new EntitySchema({
  name: 'Question',
  tableName: 'questions',
  columns: {
    id: {
      type: Number,
      primary: true,
      generated: true,
    },
    question: {
      type: 'text',
    },
    options: {
      type: 'simple-json',
    },
    correctAnswer: {
      type: Number,
    },
    order: {
      type: Number,
      default: 0,
    },
    conclusionType: {
      type: String,
      nullable: true,
    },
    conclusionData: {
      type: 'simple-json',
      nullable: true,
    },
  },
})

export const SessionParticipantEntity = new EntitySchema({
  name: 'SessionParticipant',
  tableName: 'session_participants',
  columns: {
    id: {
      type: Number,
      primary: true,
      generated: true,
    },
    userId: {
      type: Number,
    },
    sessionId: {
      type: Number,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    joinedAt: {
      type: 'timestamp',
      createDate: true,
    },
  },
  relations: {
    user: {
      type: 'many-to-one',
      target: 'User',
      joinColumn: { name: 'userId' },
    },
    session: {
      type: 'many-to-one',
      target: 'Session',
      joinColumn: { name: 'sessionId' },
    },
  },
})

export const AnswerEntity = new EntitySchema({
  name: 'Answer',
  tableName: 'answers',
  columns: {
    id: {
      type: Number,
      primary: true,
      generated: true,
    },
    userId: {
      type: Number,
    },
    questionId: {
      type: Number,
    },
    sessionParticipantId: {
      type: Number,
    },
    selectedAnswer: {
      type: Number,
    },
    isCorrect: {
      type: Boolean,
      default: false,
    },
    answeredAt: {
      type: 'timestamp',
      createDate: true,
    },
  },
  relations: {
    user: {
      type: 'many-to-one',
      target: 'User',
      joinColumn: { name: 'userId' },
    },
    question: {
      type: 'many-to-one',
      target: 'Question',
      joinColumn: { name: 'questionId' },
    },
    sessionParticipant: {
      type: 'many-to-one',
      target: 'SessionParticipant',
      joinColumn: { name: 'sessionParticipantId' },
    },
  },
})

export const AppDataSource = new DataSource({
  type: 'mysql',
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT || '3306'),
  username: process.env.DB_USERNAME || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'cyber_quiz',
  synchronize: true,
  logging: false,
  entities: [UserEntity, SessionEntity, QuestionEntity, SessionParticipantEntity, AnswerEntity],
})
