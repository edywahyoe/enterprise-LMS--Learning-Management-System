const { Sequelize, DataTypes } = require('sequelize');

const sequelize = new Sequelize(process.env.DATABASE_URL, {
    dialect: 'postgres',
    logging: false,
    define: {
        timestamps: true,
        underscored: true // Mengubah camelCase menjadi snake_case di database
    }
});

const db = {};
db.Sequelize = Sequelize;
db.sequelize = sequelize;

// Import Models
db.User = require('./user.model')(sequelize, DataTypes);
db.Course = require('./course.model')(sequelize, DataTypes);
db.Lesson = require('./lesson.model')(sequelize, DataTypes);
db.Transaction = require('./transaction.model')(sequelize, DataTypes);
db.Enrollment = require('./enrollment.model')(sequelize, DataTypes);

// Definisi Relasi (Asosiasi)

// User <-> Course (Instructor membuat banyak Course)
db.User.hasMany(db.Course, { foreignKey: 'instructor_id', as: 'managedCourses' });
db.Course.belongsTo(db.User, { foreignKey: 'instructor_id', as: 'instructor' });

// Course <-> Lesson (Satu Course punya banyak Lesson)
db.Course.hasMany(db.Lesson, { foreignKey: 'course_id', as: 'lessons', onDelete: 'CASCADE' });
db.Lesson.belongsTo(db.Course, { foreignKey: 'course_id', as: 'course' });

// User <-> Transaction (Satu User punya banyak Transaction)
db.User.hasMany(db.Transaction, { foreignKey: 'user_id', as: 'transactions' });
db.Transaction.belongsTo(db.User, { foreignKey: 'user_id', as: 'user' });

// Course <-> Transaction (Satu Course bisa dibeli di banyak Transaction)
db.Course.hasMany(db.Transaction, { foreignKey: 'course_id', as: 'transactions' });
db.Transaction.belongsTo(db.Course, { foreignKey: 'course_id', as: 'course' });

// Banyak-ke-Banyak (Many-to-Many) via Enrollment (Siswa mendaftar ke banyak Kursus)
db.User.belongsToMany(db.Course, { through: db.Enrollment, foreignKey: 'user_id', as: 'enrolledCourses' });
db.Course.belongsToMany(db.User, { through: db.Enrollment, foreignKey: 'course_id', as: 'students' });

module.exports = db;
