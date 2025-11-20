const {DataTypes} = require("sequelize");
const sequelize = require("../../config/db");

const Student = sequelize.define("Student", {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
    },
    name: {
        type: DataTypes.STRING,
        allowNull: false,
        validate: {len: [3, 100],
            notEmpty : {msg: "Name is Required"},
            min: {args: 3, msg: "Name must be at least 3 characters long"}
        }
    },
    email: {
        type: DataTypes.STRING,
        allowNull: false,
        validate: {
            notEmpty : {msg: "Email is Required"},
            isEmail: { msg: "Must be a valid email address" },
            is:{args: /^[^\s@]+@[^\s@]+\.[^\s@]+$/ , msg: "Must be a valid email address"}
        },
        unique: { msg: "Email must be unique" },
        set(value) {
            this.setDataValue('email', value.toLowerCase());
        }
        
    },
   dob: { 
        type: DataTypes.DATEONLY,
        allowNull: false,
        validate: {
            notEmpty : {msg: "Date of Birth is Required"},
            isDate: { msg: "Must be a valid date" },
        }
   },
   activeStatus: {
        type: DataTypes.BOOLEAN,
        defaultValue: true,
   },
   contactNumber: {
        type: DataTypes.STRING,
        allowNull: false,
        validate: {
            notEmpty : {msg: "Contact Number is Required"},
            is: {args: /^[0-9]{10}$/, msg: "Must be a valid 10-digit contact number"}
        },
        unique:true
   },
   rollNumber: {
        type: DataTypes.STRING,
        allowNull: false,
        validate: {
            notEmpty : {msg: "Roll Number is Required"},
        },
        unique:true,
        set(value) {
        // Trim spaces before saving
        this.setDataValue('rollNumber', value.trim());
    }
   },
  gender: {
    type: DataTypes.ENUM("Male", "Female"),
    allowNull: false,
    defaultValue: "Male",
    validate: {
        isIn: {
            args: [["Male", "Female"]],
            msg: "Gender must be either Male or Female"
        }
    }
},
address1: {
    type: DataTypes.STRING,
    allowNull: false,
    validate: {
        notEmpty : {msg: "Address Line 1 is Required"},
    },
     set(value) {
        this.setDataValue('address1', value.trim());
    }  
},
address2: {
    type: DataTypes.STRING,
    allowNull: true,
     set(value) {
        this.setDataValue('address2', value.trim());
    }
}, 
city: { 
    type: DataTypes.STRING,
    allowNull: false,
    validate: {
        notEmpty : {msg: "City is Required"},
    }   
},
state: { 
    type: DataTypes.STRING,
    allowNull: false,
    validate: {
        notEmpty : {msg: "State is Required"},
    }   
},
pincode : {
    type: DataTypes.STRING,
    allowNull: false,
    validate: {
        notEmpty : {msg: "Pincode is Required"},
        is: {args: /^[1-9][0-9]{5}$/, msg: "Please Enter a valid 6-digit pincode"}
    },  
},
password: {
    type: DataTypes.STRING,
    allowNull: false,
    validate: {
        notEmpty : {msg: "Password is Required"}
    }  
},
otp : {
    type: DataTypes.STRING,
    allowNull: true },
otpExpires: {
    type: DataTypes.DATE,
    allowNull: true },
photoUrl: {
    type: DataTypes.STRING,
    allowNull: true },
photoKey: {
    type: DataTypes.STRING,
    allowNull: true }

}, {
    tableName: "students",
    underscored: true,
    timestamps: true,
  });

  module.exports = Student;