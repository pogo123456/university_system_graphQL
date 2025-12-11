import { gql } from 'graphql-tag';
import bcrypt from 'bcrypt';
import { prisma } from './prisma.js';
import jwt from 'jsonwebtoken';

const JWT_SECRET = process.env.JWT_SECRET || 'change_this_secret';

export const typeDefs = gql`
  enum Role { ADMIN TEACHER STUDENT }

  type User {
    id: ID!
    name: String!
    email: String!
    role: Role!
    student: Student
    teacher: Teacher
  }

  type Student {
    id: ID!
    year: Int!
    user: User!
    courses: [Course!]!
    grades: [Grade!]!
  }

  type Teacher {
    id: ID!
    department: String!
    user: User!
    courses: [Course!]!
  }

  type Course {
    id: ID!
    title: String!
    description: String
    teacher: Teacher!
    students: [Student!]!
    schedule: [Schedule!]!
  }

  type Enrollment {
    id: ID!
    student: Student!
    course: Course!
    enrolledAt: String!
  }

  type Grade {
    id: ID!
    value: Int!
    date: String!
    student: Student!
    course: Course!
  }

  type Schedule {
    id: ID!
    weekday: String!
    time: String!
    room: String!
    course: Course!
  }

  type AuthPayload {
    token: String!
    user: User!
  }

  input RegisterInput {
    name: String!
    email: String!
    password: String!
    role: Role = STUDENT
    year: Int
    department: String
  }

  type Query {
    me: User
    student(id: ID!): Student
    students(year: Int, first: Int): [Student!]!
    teacher(id: ID!): Teacher
    course(id: ID!): Course
    courses(department: String): [Course!]!
  }

  type Mutation {

    createUser(name: String!, email: String!, password: String!, role: Role!): User!
    createStudent(userId: ID!, year: Int): Student!
    createTeacher(userId: ID!, department: String): Teacher!
    createCourse(title: String!, description: String, teacherId: ID!): Course!
    createGrade(studentId: ID!, courseId: ID!, value: Int!): Grade!
    createSchedule(courseId: ID!, weekday: String!, time: String!, room: String!): Schedule!
  }
`;

export const resolvers = {
  Query: {
    me: (_, __, { user }) => {
      if (!user) return null;
      return prisma.user.findUnique({
        where: { id: user.id },
        include: { student: true, teacher: true }
      });
    },

    student: (_, { id }) =>
      prisma.student.findUnique({
        where: { id: Number(id) },
        include: {
          user: true,
          grades: true
        }
      }),

    students: (_, { year, first }) =>
      prisma.student.findMany({
        where: year ? { year } : {},
        include: { user: true },
        take: first,
      }),

    teacher: (_, { id }) =>
      prisma.teacher.findUnique({
        where: { id: Number(id) },
        include: {
          user: true,
          courses: true
        }
      }),

    course: (_, { id }) =>
      prisma.course.findUnique({
        where: { id: Number(id) },
        include: {
          teacher: { include: { user: true } },
          schedule: true
        }
      }),

    courses: (_, { department }) =>
      prisma.course.findMany({
        where: department
          ? { teacher: { department } }
          : {},
        include: {
          teacher: { include: { user: true } },
          schedule: true
        }
      })
  },

  Mutation: {
  createUser: async (_, { email, name, password, role }) => {
    const hashed = await bcrypt.hash(password, 10);

    return prisma.user.create({
      data: { email, name, password: hashed, role }
    });
  },

  createStudent: async (_, { userId, year }) => {
  const uid = Number(userId);
  return prisma.student.create({
    data: {
      user: { connect: { id: uid } },
      year: year ?? 1
    }
  });
},


  createTeacher: async (_, { userId, department }) => {
    const uid = Number(userId);
    return prisma.teacher.create({
      data: {
        user: { connect: { id: uid } },
        department: department ?? "General Department"
      }
    });
  },

  createCourse: async (_, { title, description, teacherId }) => {
    return prisma.course.create({
      data: {
        title,
        description,
        teacherId: Number(teacherId)
      }
    });
  },

  createGrade: async (_, { studentId, courseId, value }) => {
    return prisma.grade.create({
      data: {
        studentId: Number(studentId),
        courseId: Number(courseId),
        value
      }
    });
  },

  createSchedule: async (_, { courseId, weekday, time, room }) => {
    return prisma.schedule.create({
      data: {
        courseId: Number(courseId),
        weekday,
        time,
        room
      }
    });
  }
}

};
