import SwiftUI

struct QRCodeView: View {
    let sessionId: String

    var body: some View {
        VStack(spacing: 18) {
            if let qr = QRCodeGenerator.generate(from: sessionId) {
                qr
                    .interpolation(.none)
                    .resizable()
                    .scaledToFit()
                    .frame(maxWidth: 320, maxHeight: 320)
                    .padding(12)
                    .background(.white)
                    .clipShape(RoundedRectangle(cornerRadius: 16))
            } else {
                Image(systemName: "qrcode")
                    .font(.system(size: 120))
            }
            Text("Session ID: \(sessionId)")
                .font(.title3.bold())
        }
    }
}
