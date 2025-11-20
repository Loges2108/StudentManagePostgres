const { DataTypes } = require("sequelize");
const sequelize = require("../../config/db"); 
const Student = require("./Student");

const Education = sequelize.define(
  "Education",
  {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    studentId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      unique: true, 
      validate: {
        notEmpty: { msg: "Student is Required" },
      },
      references: {
        model: Student,
        key: "id",
      },
      onDelete: "CASCADE", 
    },
    qualification: {
      type: DataTypes.ENUM("10th", "12th", "Diploma", "UG", "PG"),
      allowNull: false,
      validate: {
        notEmpty: { msg: "Qualification is Required" },
      },
    },
    institutionName: {
      type: DataTypes.STRING,
      allowNull: false,
      validate: {
        notEmpty: { msg: "Institution Name is Required" },
      },
    set(value) {
        this.setDataValue('institutionName', value.trim());
    }
    },
    courseOrStream: {
      type: DataTypes.STRING,
      allowNull: false,
      validate: {
        notEmpty: { msg: "Course or Stream is Required" },
      },
        set(value) {
        this.setDataValue('courseOrStream', value.trim());
    }
    },
 yearOfPassing: {
    type: DataTypes.INTEGER,
    allowNull: false,
    validate: {
        notEmpty: { msg: "Year of passing is required" },
        min: {
            args: 1900,
            msg: "Enter a valid year"
        },
        max: {
            args: new Date().getFullYear(),
            msg: "Year cannot be in the future"
        }
    }
},
  marksOrPercentage: {
    type: DataTypes.FLOAT, 
    allowNull: false,
    validate: {
        notEmpty: { msg: "Percentage is required" },
        min: {
            args: 0,
            msg: "Value cannot be less than 0"
        },
        max: {
            args: 100,
            msg: "Value cannot be more than 100"
        }
    }
}

  },
  {
    tableName: "education",
    timestamps: true,
  }
);

// One-to-one association
Education.belongsTo(Student, { foreignKey: "studentId", onDelete: "CASCADE" });
Student.hasOne(Education, { foreignKey: "studentId" });

module.exports = Education;
