import SwiftUI

struct NameEntryView: View {
    let title: String
    let placeholder: String
    @Binding var text: String
    let ctaTitle: String
    let onSubmit: () -> Void

    var body: some View {
        VStack(spacing: 14) {
            Text(title)
                .font(.title2.bold())
            TextField(placeholder, text: $text)
                .padding()
                .background(Theme.card)
                .clipShape(RoundedRectangle(cornerRadius: 12))
                .onChange(of: text) { newValue in
                    if newValue.count > 16 {
                        text = String(newValue.prefix(16))
                    }
                }
            Button(ctaTitle, action: onSubmit)
                .buttonStyle(PrimaryButtonStyle(color: Theme.accentBlue))
                .disabled(text.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty)
        }
        .padding()
        .background(Theme.background.ignoresSafeArea())
    }
}
