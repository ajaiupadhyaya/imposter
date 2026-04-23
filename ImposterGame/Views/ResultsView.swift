import SwiftUI

struct ResultsView: View {
    @EnvironmentObject private var sessionVM: SessionViewModel
    @EnvironmentObject private var gameVM: GameViewModel

    var body: some View {
        VStack(spacing: 16) {
            Text("Results")
                .font(.largeTitle.bold())

            Text(gameVM.resultsText.isEmpty ? "Round complete." : gameVM.resultsText)
                .font(.title3.weight(.semibold))
                .multilineTextAlignment(.center)

            if let reason = sessionVM.session?.resultReason {
                Text(reason)
                    .font(.subheadline)
                    .foregroundStyle(.secondary)
                    .multilineTextAlignment(.center)
            }

            if let imposterId = sessionVM.session?.revealedImposterId {
                let imposterName = sessionVM.players.first(where: { $0.id == imposterId })?.name ?? "Unknown"
                Text("Imposter: \(imposterName)")
                    .font(.headline)
            }

            if let imposterWord = sessionVM.session?.revealedImposterWord {
                Text("Imposter word: \(imposterWord)")
                    .foregroundStyle(.secondary)
            }

            VStack(alignment: .leading, spacing: 8) {
                Text("Votes")
                    .font(.headline)
                if let imposterVotes = sessionVM.session?.resultImposterVoteCount,
                   let totalVotes = sessionVM.session?.resultTotalVotes,
                   let topVotes = sessionVM.session?.resultTopVoteCount {
                    Text("Imposter votes: \(imposterVotes)/\(totalVotes), top votes: \(topVotes)")
                        .font(.footnote)
                        .foregroundStyle(.secondary)
                }
                ForEach(sessionVM.players) { player in
                    HStack {
                        Text(player.name)
                        Spacer()
                        Text("\(gameVM.voteTally[player.id ?? ""] ?? 0)")
                    }
                }
            }
            .padding()
            .background(Theme.card)
            .clipShape(RoundedRectangle(cornerRadius: 12))

            Button("Play Again") {
                Task { await gameVM.playAgain(sessionId: sessionVM.sessionId) }
            }
            .buttonStyle(PrimaryButtonStyle(color: Theme.accentGreen))

            Button("End Game") {
                Task { await sessionVM.endGame() }
            }
            .buttonStyle(PrimaryButtonStyle(color: Theme.accentPurple))
        }
        .padding()
        .onAppear {
            gameVM.computeResults(players: sessionVM.players, session: sessionVM.session)
        }
    }
}
