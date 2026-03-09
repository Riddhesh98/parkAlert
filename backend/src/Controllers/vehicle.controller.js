import User from "../Models/user.model.js"; 
import Vehicle from "../Models/vehicle.model.js";

export const registerVehicle = async (req, res) => {
    const userId = req.user.userId;

    const user = await User.findById(userId);
    if(!user){
        return res.status(400).json({ message: "User not found" });
    }

    const { vehicleNumber, vehicleType, vehicleModel, vehicleColor, qrCode } = req.body;

    const newVehicle = new Vehicle({
        owner: user._id,
        vehicleNumber,
        vehicleType,
        vehicleModel,
        vehicleColor,
        qrCode
    });

    try {
        await newVehicle.save();
        res.status(201).json({ message: "Vehicle registered successfully" });
    } catch (error) {
        res.status(500).json({ message: "Error registering vehicle", error: error.message });
    }

}