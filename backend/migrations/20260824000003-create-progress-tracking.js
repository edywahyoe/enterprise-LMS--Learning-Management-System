'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    // Tabel untuk mencatat lesson spesifik yang diselesaikan siswa
    await queryInterface.createTable('student_lesson_progress', {
      id: { type: Sequelize.INTEGER, primaryKey: true, autoIncrement: true, allowNull: false },
      user_id: { type: Sequelize.INTEGER, references: { model: 'users', key: 'id' }, onDelete: 'CASCADE', allowNull: false },
      lesson_id: { type: Sequelize.INTEGER, references: { model: 'lessons', key: 'id' }, onDelete: 'CASCADE', allowNull: false },
      course_id: { type: Sequelize.INTEGER, references: { model: 'courses', key: 'id' }, onDelete: 'CASCADE', allowNull: false },
      is_watched: { type: Sequelize.BOOLEAN, defaultValue: true, allowNull: false },
      watched_at: { type: Sequelize.DATE, defaultValue: Sequelize.literal('CURRENT_TIMESTAMP') }
    });

    await queryInterface.addIndex('student_lesson_progress', ['user_id', 'lesson_id'], { unique: true });
  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.dropTable('student_lesson_progress');
  }
};
