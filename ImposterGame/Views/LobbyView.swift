import SwiftUI

struct LobbyView: View {
    @EnvironmentObject private var sessionVM: SessionViewModel
    @StateObject private var lobbyVM = LobbyViewModel()

    var body: some View {
        ScrollView {
            VStack(spacing: 18) {
                if sessionVM.isHostFlow {
                    QRCodeView(sessionId: sessionVM.sessionId)
                } else {
                    Text("Waiting for host to start...")
                        .font(.title3.weight(.semibold))
                }

                VStack(alignment: .leading, spacing: 10) {
                    Text("Players (\(sessionVM.players.count))")
                        .font(.headline)
                    ForEach(sessionVM.players) { player in
                        HStack {
                            Circle()
                                .fill(player.isConnected ? Theme.accentGreen : .gray)
                                .frame(width: 10, height: 10)
                            Text(player.name)
                            if player.isHost {
                                Text("HOST")
                                    .font(.caption.bold())
                                    .foregroundStyle(Theme.accentBlue)
                            }
                            Spacer()
                        }
                        .padding()
                        .background(Theme.card)
                        .clipShape(RoundedRectangle(cornerRadius: 12))
                        .contextMenu {
                            if sessionVM.isHostFlow, let id = player.id, id != sessionVM.currentPlayerId {
                                Button("Kick Player", role: .destructive) {
                                    Task { await sessionVM.kickPlayer(id) }
                                }
                            }
                        }
                    }
                }

                if sessionVM.isHostFlow {
                    Picker("Category", selection: $sessionVM.selectedCategory) {
                        ForEach(lobbyVM.categoryOptions, id: \.self) { category in
                            Text(category).tag(category)
                        }
                    }
                    .pickerStyle(.menu)
                    .frame(maxWidth: .infinity, alignment: .leading)
                    .onChange(of: sessionVM.selectedCategory) { category in
                        Task { await sessionVM.setCategory(category) }
                    }

                    Button("Start Game") {
                        Task { await sessionVM.startGame() }
                    }
                    .buttonStyle(PrimaryButtonStyle(color: Theme.accentPurple))
                    .disabled(sessionVM.players.count < 3)
                }
            }
            .padding()
        }
    }
}
