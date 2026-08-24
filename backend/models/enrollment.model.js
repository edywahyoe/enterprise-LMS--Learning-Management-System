module.exports = (sequelize, DataTypes) => {
    return sequelize.define('Enrollment', {
        id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true }
    }, {
        indexes: [{ unique: true, fields: ['user_id', 'course_id'] }]
    });
};
