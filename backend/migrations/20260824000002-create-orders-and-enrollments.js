'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    // Tabel Transactions
    await queryInterface.createTable('transactions', {
      id: { type: Sequelize.STRING, primaryKey: true, allowNull: false },
      user_id: { type: Sequelize.INTEGER, references: { model: 'users', key: 'id' }, onDelete: 'CASCADE' },
      course_id: { type: Sequelize.INTEGER, references: { model: 'courses', key: 'id' }, onDelete: 'CASCADE' },
      amount: { type: Sequelize.DECIMAL(12, 2), allowNull: false },
      status: { type: Sequelize.ENUM('PENDING', 'SETTLEMENT', 'EXPIRE', 'CANCEL'), defaultValue: 'PENDING' },
      payment_type: { type: Sequelize.STRING },
      snap_token: { type: Sequelize.STRING },
      created_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.literal('CURRENT_TIMESTAMP') },
      updated_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.literal('CURRENT_TIMESTAMP') }
    });

    // Tabel Enrollments (Menambahkan kolom progress_percent untuk optimasi query)
    await queryInterface.createTable('enrollments', {
      id: { type: Sequelize.INTEGER, primaryKey: true, autoIncrement: true, allowNull: false },
      user_id: { type: Sequelize.INTEGER, references: { model: 'users', key: 'id' }, onDelete: 'CASCADE', allowNull: false },
      course_id: { type: Sequelize.INTEGER, references: { model: 'courses', key: 'id' }, onDelete: 'CASCADE', allowNull: false },
      progress_percent: { type: Sequelize.INTEGER, defaultValue: 0, allowNull: false },
      is_completed: { type: Sequelize.BOOLEAN, defaultValue: false, allowNull: false },
      enrolled_at: { type: Sequelize.DATE, defaultValue: Sequelize.literal('CURRENT_TIMESTAMP') },
      completed_at: { type: Sequelize.DATE, allowNull: true },
      certiicate_url:{type: Sequelize.STRING, defaultValue: 0, allowNull: true},
      created_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.literal('CURRENT_TIMESTAMP') },
      updated_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.literal('CURRENT_TIMESTAMP') }
    });

    // Gabungan Unique Index agar tidak bisa double enroll
    await queryInterface.addIndex('enrollments', ['user_id', 'course_id'], { unique: true });
  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.dropTable('enrollments');
    await queryInterface.dropTable('transactions');
  }
};
