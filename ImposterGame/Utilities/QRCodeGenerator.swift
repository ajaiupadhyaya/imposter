import SwiftUI
import CoreImage.CIFilterBuiltins

enum QRCodeGenerator {
    static func generate(from text: String) -> Image? {
        let context = CIContext()
        let filter = CIFilter.qrCodeGenerator()
        filter.message = Data(text.utf8)
        filter.correctionLevel = "Q"

        guard let outputImage = filter.outputImage else {
            return nil
        }

        let transform = CGAffineTransform(scaleX: 12, y: 12)
        let scaled = outputImage.transformed(by: transform)

        guard let cgImage = context.createCGImage(scaled, from: scaled.extent) else {
            return nil
        }

        return Image(decorative: cgImage, scale: 1.0)
    }
}
