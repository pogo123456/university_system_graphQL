const { PrismaClient } = require("@prisma/client");
const bcrypt = require("bcrypt");

const prisma = new PrismaClient();

async function main() {
  console.log("🔥 Resetting database...");

  // FULL RESET
  await prisma.grade.deleteMany();
  await prisma.schedule.deleteMany();
  await prisma.enrollment.deleteMany();
  await prisma.course.deleteMany();
  await prisma.student.deleteMany();
  await prisma.teacher.deleteMany();
  await prisma.user.deleteMany();

  console.log("✔ Database cleared.");

  // -----------------------------
  // 1. CREATE STUDENTS
  // -----------------------------
  const studentsRaw = [
    ["Ivan Igonin", "igonin"],
    ["Nikita Kleymenov", "kleymenov"],
    ["Polina Lavrova", "lavrova"],
    ["Veronika Scryagina", "scryagina"],
    ["Maria Afanasieva", "afanasieva"],
    ["Liza Grigorova", "grigorova"]
  ];

  const createdStudents = [];

  for (const [name, login] of studentsRaw) {
    const email = `brigada_team_${login}@gubkin.ru`;

    const user = await prisma.user.create({
      data: {
        name,
        email,
        role: "STUDENT",
        password: await bcrypt.hash("password123", 10)
      }
    });

    const student = await prisma.student.create({
      data: {
        userId: user.id,
        year: 1
      }
    });

    createdStudents.push(student);
  }

  console.log("✔ Students created.");

  // -----------------------------
  // 2. CREATE TEACHERS
  // -----------------------------

  const teachersRaw = [
    ["Антон Михайлович Тупысев", "tupysev"],
    ["Инна Николаевна Мельникова", "melnikova"],
    ["Дмитрий Геннадьевич Леонов", "leonov"]
  ];

  const createdTeachers = [];

  for (const [name, login] of teachersRaw) {
    const email = `university_${login}@gubkin.ru`;

    const user = await prisma.user.create({
      data: {
        name,
        email,
        role: "TEACHER",
        password: await bcrypt.hash("password123", 10)
      }
    });

    const teacher = await prisma.teacher.create({
      data: {
        userId: user.id,
        department: "University Department"
      }
    });

    createdTeachers.push(teacher);
  }

  console.log("✔ Teachers created.");

  // -----------------------------
  // 3. CREATE COURSES + assign teachers
  // -----------------------------

  const coursesRaw = [
    {
      title: "Decision Making Theory",
      description: "Study of models, methods and tools used for optimal decision making.",
      teacher: createdTeachers[0] // Тупысев
    },
    {
      title: "Probability Theory",
      description: "Fundamentals of probability, random variables and distributions.",
      teacher: createdTeachers[1] // Мельникова
    },
    {
      title: "Object-Oriented Programming",
      description: "Introduction to OOP, classes, inheritance, polymorphism and design.",
      teacher: createdTeachers[2] // Леонов
    },
    {
      title: "Basics of Telecommunications",
      description: "Overview of communication systems, networks and data transfer principles.",
      teacher: createdTeachers[0] // Тупысев
    }
  ];

  const createdCourses = [];

  for (const c of coursesRaw) {
    const course = await prisma.course.create({
      data: {
        title: c.title,
        description: c.description,
        teacherId: c.teacher.id
      }
    });
    createdCourses.push(course);
  }

  console.log("✔ Courses created and assigned.");

  // -----------------------------
  // 4. CREATE GRADES
  // -----------------------------

  for (const student of createdStudents) {
    for (const course of createdCourses) {
      await prisma.grade.create({
        data: {
          studentId: student.id,
          courseId: course.id,
          value: Math.random() < 0.5 ? 4 : 5
        }
      });
    }
  }

  console.log("✔ Grades created for all students.");

      // Расписание
  const days = ["Monday", "Tuesday", "Thursday", "Friday"];
  const times = ["10:00", "11:45"];
  const rooms = ["1212", "1205", "1214", "1206"];

  const schedules = [];

  function randomChoice(array) {
  return array[Math.floor(Math.random() * array.length)];
  }

  for (const course of createdCourses) {
  const assignedDays = [...days].sort(() => 0.5 - Math.random()).slice(0, 2);

  for (const day of assignedDays) {
    const time = randomChoice(times);
    const room = randomChoice(rooms);

    schedules.push({
      courseId: course.id,
      time,
      room,
      day
    });
  }

  }

  for (const sched of schedules) {
  await prisma.schedule.create({
  data: {
  courseId: sched.courseId,
  weekday: sched.day,
  time: sched.time,
  room: sched.room
  }
  });
  }
  
  console.log("✔ Schedule created.");
  console.log("🎉 SEEDING COMPLETE!");
}

main()
  .catch((e) => console.error(e))
  .finally(async () => {
    await prisma.$disconnect();
  });
