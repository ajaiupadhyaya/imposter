import SwiftUI

struct HomeView: View {
    @EnvironmentObject private var sessionVM: SessionViewModel
    @State private var hostName: String = ""
    @State private var joinName: String = ""
    @State private var joinSessionId: String = ""
    @State private var showHostSheet = false
    @State private var showJoinSheet = false
    @State private var showScanner = false

    var body: some View {
        VStack(spacing: 28) {
            Spacer()
            VStack(spacing: 10) {
                Image(systemName: "theatermasks.fill")
                    .font(.system(size: 64))
                    .foregroundStyle(Theme.accentBlue)
                Text("Imposter")
                    .font(.custom("Inter", size: 44).weight(.heavy))
                    .foregroundStyle(Theme.text)
                Text("Party deduction game")
                    .font(.custom("Inter", size: 16))
                    .foregroundStyle(Theme.textSubtle)
            }

            VStack(spacing: 14) {
                Button("Host Game") {
                    showHostSheet = true
                }
                .buttonStyle(PrimaryButtonStyle(color: Theme.accentBlue))

                Button("Join Game") {
                    showJoinSheet = true
                }
                .buttonStyle(PrimaryButtonStyle(color: Theme.accentGreen))
            }
            Spacer()
        }
        .padding()
        .sheet(isPresented: $showHostSheet) {
            NameEntryView(
                title: "Host Name",
                placeholder: "Your name",
                text: $hostName,
                ctaTitle: "Create Session"
            ) {
                Task { await sessionVM.hostGame(with: hostName.trimmed) }
                showHostSheet = false
            }
        }
        .sheet(isPresented: $showJoinSheet) {
            VStack(spacing: 18) {
                Text("Join Session")
                    .font(.title2.bold())
                TextField("Session ID", text: $joinSessionId)
                    .textInputAutocapitalization(.characters)
                    .padding()
                    .background(Theme.surface)
                    .border(Theme.outline, width: 1)
                Button("Scan QR Code") { showScanner = true }
                    .buttonStyle(PrimaryButtonStyle(color: Theme.text))
                NameEntryView(
                    title: "Player Name",
                    placeholder: "What's your name?",
                    text: $joinName,
                    ctaTitle: "Join"
                ) {
                    Task { await sessionVM.joinGame(sessionId: joinSessionId.trimmed.uppercased(), name: joinName.trimmed) }
                    showJoinSheet = false
                }
            }
            .padding()
            .background(Theme.background.ignoresSafeArea())
            .sheet(isPresented: $showScanner) {
                QRScannerView { code in
                    joinSessionId = code.uppercased()
                    showScanner = false
                }
            }
        }
    }
}

private extension String {
    var trimmed: String {
        trimmingCharacters(in: .whitespacesAndNewlines)
    }
}

struct PrimaryButtonStyle: ButtonStyle {
    let color: Color

    func makeBody(configuration: Configuration) -> some View {
        configuration.label
            .font(.custom("Inter", size: 16).weight(.semibold))
            .frame(maxWidth: .infinity, minHeight: 52)
            .background(color.opacity(configuration.isPressed ? 0.8 : 1.0))
            .foregroundStyle(Theme.surface)
            .border(Theme.outline, width: 1)
    }
}
