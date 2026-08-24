module.exports = (sequelize, DataTypes) => {
    return sequelize.define('StudentLessonProgress', {
        id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
        is_watched: { type: DataTypes.BOOLEAN, defaultValue: true }
    }, {
        tableName: 'student_lesson_progress',
        timestamps: false // Kita handle manual pakai watched_at di database
    });
};
