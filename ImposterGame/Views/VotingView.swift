import SwiftUI

struct VotingView: View {
    @EnvironmentObject private var sessionVM: SessionViewModel
    @EnvironmentObject private var gameVM: GameViewModel

    var body: some View {
        VStack(spacing: 14) {
            Text("Vote For The Imposter")
                .font(.title2.bold())

            ScrollView {
                VStack(spacing: 10) {
                    ForEach(sessionVM.players) { player in
                        Button {
                            gameVM.voteSelection = player.id
                        } label: {
                            HStack {
                                VStack(alignment: .leading, spacing: 4) {
                                    Text(player.name)
                                        .font(.headline)
                                    if let clue = player.clue {
                                        Text("Clue: \(clue)")
                                            .font(.subheadline)
                                            .foregroundStyle(.secondary)
                                    }
                                }
                                Spacer()
                                if gameVM.voteSelection == player.id {
                                    Image(systemName: "checkmark.circle.fill")
                                        .foregroundStyle(Theme.accentGreen)
                                }
                            }
                            .padding()
                            .frame(maxWidth: .infinity)
                            .background(Theme.card)
                            .clipShape(RoundedRectangle(cornerRadius: 12))
                        }
                        .disabled(player.id == sessionVM.currentPlayerId)
                    }
                }
            }

            Button("Submit Vote") {
                Task {
                    await gameVM.submitVote(sessionId: sessionVM.sessionId, myPlayerId: sessionVM.currentPlayerId)
                    await gameVM.maybeRevealResults(sessionId: sessionVM.sessionId, players: sessionVM.players)
                }
            }
            .buttonStyle(PrimaryButtonStyle(color: Theme.accentBlue))
            .disabled(gameVM.voteSelection == nil)
        }
        .padding()
    }
}
