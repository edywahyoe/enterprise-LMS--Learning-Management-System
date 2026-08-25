'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    // 1. Ekstensi UUID jika diperlukan atau gunakan SERIAL
    
    // 2. Tabel Users
    await queryInterface.createTable('users', {
      id: { type: Sequelize.INTEGER, primaryKey: true, autoIncrement: true, allowNull: false },
      name: { type: Sequelize.STRING, allowNull: false },
      email: { type: Sequelize.STRING, allowNull: false, unique: true },
      password_hash: { type: Sequelize.STRING, allowNull: true },
      role: { type: Sequelize.ENUM('STUDENT', 'INSTRUCTOR', 'ADMIN'), defaultValue: 'STUDENT', allowNull: false },
      google_id: { type: Sequelize.STRING, unique: true, allowNull: true },
      avatar: { type: Sequelize.STRING, allowNull: true },
      expertise:{ type: Sequelize.STRING, allowNull: true },
      linkedin_url:{ type: Sequelize.STRING, allowNull: true },
      cv_url:{ type: Sequelize.STRING, allowNull: true },
      created_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.literal('CURRENT_TIMESTAMP') },
      updated_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.literal('CURRENT_TIMESTAMP') }
    });

    // 3. Tabel Courses
    await queryInterface.createTable('courses', {
      id: { type: Sequelize.INTEGER, primaryKey: true, autoIncrement: true, allowNull: false },
      title: { type: Sequelize.STRING, allowNull: false },
      description: { type: Sequelize.TEXT, allowNull: true },
      price: { type: Sequelize.DECIMAL(12, 2), allowNull: false, defaultValue: 0.00 },
      instructor_id: { 
        type: Sequelize.INTEGER, 
        references: { model: 'users', key: 'id' },
        onUpdate: 'CASCADE', onDelete: 'SET NULL', allowNull: true 
      },
      created_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.literal('CURRENT_TIMESTAMP') },
      updated_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.literal('CURRENT_TIMESTAMP') }
    });

    // 4. Tabel Lessons
    await queryInterface.createTable('lessons', {
      id: { type: Sequelize.INTEGER, primaryKey: true, autoIncrement: true, allowNull: false },
      course_id: { 
        type: Sequelize.INTEGER, 
        references: { model: 'courses', key: 'id' },
        onUpdate: 'CASCADE', onDelete: 'CASCADE', allowNull: false 
      },
      title: { type: Sequelize.STRING, allowNull: false },
      content_text: { type: Sequelize.TEXT, allowNull: true },
      video_url: { type: Sequelize.STRING, allowNull: true },
      order_index: { type: Sequelize.INTEGER, allowNull: false },
      created_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.literal('CURRENT_TIMESTAMP') },
      updated_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.literal('CURRENT_TIMESTAMP') }
    });
  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.dropTable('lessons');
    await queryInterface.dropTable('courses');
    await queryInterface.dropTable('users');
  }
};
