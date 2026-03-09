import User from "../Models/user.model.js";
import Vehicle from "../Models/vehicle.model.js";

export const registerVehicle = async (req, res) => {
  try {
    const userId = req.user?.userId;
    if (!userId) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    const user = await User.findById(userId);
    if (!user) {
      return res.status(400).json({ message: "User not found" });
    }

    const { vehicleNumber, vehicleType, vehicleModel, vehicleColor } = req.body;
    if (!vehicleNumber || !vehicleType || !vehicleModel || !vehicleColor) {
      return res.status(400).json({ message: "Missing required fields" });
    }

    // Create vehicle first so we can include its real ID in the QR payload.
    const newVehicle = new Vehicle({
      owner: user._id,
      vehicleNumber,
      vehicleType,
      vehicleModel,
      vehicleColor,
      qrCode: "pending",
    });

    await newVehicle.save();

    // Store the QR payload including owner details
    const qrPayload = JSON.stringify({
      vehicleId: newVehicle._id.toString(),
      name: user.name,
      phone: user.phone,
      email: user.email,
      guardianName: user.guardianName,
      guardianPhone: user.guardianPhone
    });

    newVehicle.qrCode = qrPayload;
    await newVehicle.save();

    res.status(201).json({
      message: "Vehicle registered successfully",
      vehicle: {
        id: newVehicle._id,
        vehicleNumber: newVehicle.vehicleNumber,
        vehicleType: newVehicle.vehicleType,
        vehicleModel: newVehicle.vehicleModel,
        vehicleColor: newVehicle.vehicleColor,
        qrCode: newVehicle.qrCode,
      },
    });
  } catch (error) {
    res.status(500).json({ message: "Error registering vehicle", error: error.message });
  }
}

export const getMyVehicles = async (req, res) => {
  try {
    const userId = req.user?.userId;
    if (!userId) return res.status(401).json({ message: "Unauthorized" });

    const vehicles = await Vehicle.find({ owner: userId })
      .populate("owner", "name email phone guardianName guardianPhone")
      .sort({ createdAt: -1 });
    res.status(200).json({
      vehicles: vehicles.map((v) => ({
        id: v._id,
        vehicleNumber: v.vehicleNumber,
        vehicleType: v.vehicleType,
        vehicleModel: v.vehicleModel,
        vehicleColor: v.vehicleColor,
        qrCode: v.qrCode,
        owner: v.owner,
        createdAt: v.createdAt,
      })),
    });
  } catch (error) {
    res.status(500).json({ message: "Error fetching vehicles", error: error.message });
  }
};

export const updateVehicle = async (req, res) => {
  try {
    const userId = req.user?.userId;
    if (!userId) return res.status(401).json({ message: "Unauthorized" });

    const { id } = req.params;
    const vehicle = await Vehicle.findById(id);
    if (!vehicle) return res.status(404).json({ message: "Vehicle not found" });
    if (String(vehicle.owner) !== String(userId)) return res.status(403).json({ message: "Forbidden" });

    const { vehicleNumber, vehicleType, vehicleModel, vehicleColor } = req.body;
    if (vehicleNumber) vehicle.vehicleNumber = vehicleNumber;
    if (vehicleType) vehicle.vehicleType = vehicleType;
    if (vehicleModel) vehicle.vehicleModel = vehicleModel;
    if (vehicleColor) vehicle.vehicleColor = vehicleColor;

    const populatedVehicle = await Vehicle.findById(id).populate("owner", "name email phone guardianName guardianPhone");

    // Refresh QR payload
    populatedVehicle.qrCode = JSON.stringify({
      vehicleId: populatedVehicle._id.toString(),
      name: populatedVehicle.owner?.name,
      phone: populatedVehicle.owner?.phone,
      email: populatedVehicle.owner?.email,
      guardianName: populatedVehicle.owner?.guardianName,
      guardianPhone: populatedVehicle.owner?.guardianPhone
    });

    await populatedVehicle.save();

    res.status(200).json({
      message: "Vehicle updated successfully",
      vehicle: {
        id: populatedVehicle._id,
        vehicleNumber: populatedVehicle.vehicleNumber,
        vehicleType: populatedVehicle.vehicleType,
        vehicleModel: populatedVehicle.vehicleModel,
        vehicleColor: populatedVehicle.vehicleColor,
        qrCode: populatedVehicle.qrCode,
      },
    });
  } catch (error) {
    res.status(500).json({ message: "Error updating vehicle", error: error.message });
  }
};

export const deleteVehicle = async (req, res) => {
  try {
    const userId = req.user?.userId;
    if (!userId) return res.status(401).json({ message: "Unauthorized" });

    const { id } = req.params;
    const vehicle = await Vehicle.findById(id);
    if (!vehicle) return res.status(404).json({ message: "Vehicle not found" });
    if (String(vehicle.owner) !== String(userId)) return res.status(403).json({ message: "Forbidden" });

    await Vehicle.deleteOne({ _id: id });
    res.status(200).json({ message: "Vehicle deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: "Error deleting vehicle", error: error.message });
  }
};