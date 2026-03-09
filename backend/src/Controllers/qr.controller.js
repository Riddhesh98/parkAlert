import QRCode from "qrcode";
import Vehicle from "../Models/vehicle.model.js";

// Generate QR Code. Note: This could be done on vehicle creation too.export const generateQR = async (req, res) => {
    export const generateQR = async (req, res) => {
        try {
          const { vehicleId } = req.body;
      
          if (!vehicleId) {
            return res.status(400).json({ message: "Vehicle ID is required" });
          }
      
          const vehicle = await Vehicle
            .findById(vehicleId)
            .populate("owner", "name email phone guardianName guardianPhone");
      
          if (!vehicle) {
            return res.status(404).json({ message: "Vehicle not found" });
          }
      
          const payload = {
            vehicleId: vehicle._id.toString(),
            name: vehicle.owner?.name,
            phone: vehicle.owner?.phone,
            email: vehicle.owner?.email,
            guardianName: vehicle.owner?.guardianName,
            guardianPhone: vehicle.owner?.guardianPhone
          };
      
          const qrString = JSON.stringify(payload);
      
          const qrCodeImage = await QRCode.toDataURL(qrString);
      
          vehicle.qrCode = qrCodeImage;
          await vehicle.save();
      
          res.status(200).json({
            message: "QR code generated successfully",
            qrCode: qrCodeImage
          });
      
        } catch (error) {
          res.status(500).json({
            message: "Error generating QR code",
            error: error.message
          });
        }
      };
    
    

// Scan QR Code
export const scanQR = async (req, res) => {
    try {
        // Here we take vehicleId from req.params (URL), not req.body
        const { vehicleId } = req.params;

        if (!vehicleId) {
             return res.status(400).json({ message: "Vehicle ID is required in URL" });
        }

        const vehicle = await Vehicle.findById(vehicleId).populate("owner", "name email phone guardianName guardianPhone");

        if (!vehicle) {
            return res.status(404).json({ message: "Vehicle not found from scanned QR code" });
        }

        // Return the required details for the frontend to display
        res.status(200).json({
            message: "Vehicle details retrieved successfully",
            vehicle: {
                id: vehicle._id,
                vehicleNumber: vehicle.vehicleNumber,
                vehicleType: vehicle.vehicleType,
                vehicleModel: vehicle.vehicleModel,
                vehicleColor: vehicle.vehicleColor
            },
            owner: vehicle.owner
        });
    } catch (error) {
        res.status(500).json({ message: "Error retrieving vehicle details", error: error.message });
    }
};
