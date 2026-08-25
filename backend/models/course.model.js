// backend/models/course.model.js
module.exports = (sequelize, DataTypes) => {
    const Course = sequelize.define('Course', {
        id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true,
            allowNull: false
        },
        title: {
            type: DataTypes.STRING,
            allowNull: false,
            validate: {
                notEmpty: { msg: "Judul kursus tidak boleh kosong." }
            }
        },
        description: {
            type: DataTypes.TEXT,
            allowNull: true
        },
        price: {
            type: DataTypes.DECIMAL(12, 2),
            allowNull: false,
            defaultValue: 0.00,
            validate: {
                // 🛡️ ENTERPRISE FIX: Menggunakan Fungsi Validasi Kustom
                isNotNegative(value) {
                    // Konversi nilai database ke tipe float murni sebelum dibandingkan
                    if (parseFloat(value) < 0) {
                        throw new Error('Harga tidak boleh bernilai negatif.');
                    }
                }
            }
        },
        instructor_id: {
            type: DataTypes.INTEGER,
            allowNull: true,
            references: {
                model: 'users',
                key: 'id'
            }
        }
    }, {
        tableName: 'courses',
        timestamps: true,
        underscored: true
    });

    return Course;
};
