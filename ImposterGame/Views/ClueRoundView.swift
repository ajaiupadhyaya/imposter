import SwiftUI

struct ClueRoundView: View {
    @EnvironmentObject private var sessionVM: SessionViewModel
    @EnvironmentObject private var gameVM: GameViewModel

    private var myTurn: Bool {
        guard
            let session = sessionVM.session,
            let currentTurnPlayerId = session.turnOrder[safe: session.currentTurnIndex]
        else {
            return false
        }
        return currentTurnPlayerId == sessionVM.currentPlayerId
    }

    var body: some View {
        VStack(spacing: 14) {
            Text("Clue Round")
                .font(.title2.bold())

            if let currentTurnName = currentTurnPlayer?.name {
                Text("Current turn: \(currentTurnName)")
                    .foregroundStyle(Theme.accentGreen)
            }

            ScrollView {
                VStack(spacing: 10) {
                    ForEach(sessionVM.players) { player in
                        HStack {
                            Text(player.name)
                            Spacer()
                            Text(player.clue ?? "...")
                                .foregroundStyle(player.clue == nil ? .secondary : .white)
                        }
                        .padding()
                        .background(Theme.card)
                        .clipShape(RoundedRectangle(cornerRadius: 12))
                    }
                }
            }

            if myTurn {
                TextField("One-word clue", text: $gameVM.clueInput)
                    .textInputAutocapitalization(.never)
                    .autocorrectionDisabled()
                    .padding()
                    .background(Theme.card)
                    .clipShape(RoundedRectangle(cornerRadius: 12))
                Button("Submit Clue") {
                    Task {
                        await gameVM.submitClue(
                            session: sessionVM.session,
                            myPlayerId: sessionVM.currentPlayerId
                        )
                    }
                }
                .buttonStyle(PrimaryButtonStyle(color: Theme.accentPurple))
            } else {
                Text("Waiting for your turn...")
                    .foregroundStyle(.secondary)
            }
        }
        .padding()
        .task(id: sessionVM.session?.currentTurnIndex) {
            await gameVM.skipDisconnectedTurnIfNeeded(
                session: sessionVM.session,
                players: sessionVM.players,
                isHost: sessionVM.session?.hostId == sessionVM.currentPlayerId
            )
        }
    }

    private var currentTurnPlayer: Player? {
        guard
            let session = sessionVM.session,
            let id = session.turnOrder[safe: session.currentTurnIndex]
        else {
            return nil
        }
        return sessionVM.players.first(where: { $0.id == id })
    }
}
