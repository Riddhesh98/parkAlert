import QRCode from "qrcode";

const generateOR = async (req, res) => {
    try{
        const { data } = req.body;
        const qrCode = await QRCode.toDataURL(data);
        res.status(200).json({ qrCode });
    } catch (error) {
        res.status(500).json({ message: "Error generating QR code", error: error.message });
    }
}
