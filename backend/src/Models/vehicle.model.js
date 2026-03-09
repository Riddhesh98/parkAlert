import mongoose from "mongoose";


const vehicleSchema = new mongoose.Schema({
   owner : {
       type : mongoose.Schema.Types.ObjectId,
       ref : "User",
       required : true
   },
   vehicleNumber : {
       type : String,
       required : true
   },
   vehicleType : {
       type : String,
       required : true
   },
   vehicleModel : {
       type : String,
       required : true
   },
   vehicleColor : {
       type : String,
       required : true
   },
   
   qrCode : {
       type : String,
       required : true
   },


    
},{timestamps : true});


const Vehicle = mongoose.model("Vehicle", vehicleSchema);
