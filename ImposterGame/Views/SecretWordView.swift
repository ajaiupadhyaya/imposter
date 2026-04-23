import SwiftUI

struct SecretWordView: View {
    @EnvironmentObject private var sessionVM: SessionViewModel
    @EnvironmentObject private var gameVM: GameViewModel
    @State private var secondsRemaining = 10
    @State private var timerStarted = false

    var body: some View {
        Group {
            if gameVM.revealWord {
                VStack(spacing: 16) {
                    Text("Your secret word")
                        .font(.title2.bold())
                    Text(gameVM.privateWord)
                        .font(.system(size: 40, weight: .heavy, design: .rounded))
                        .multilineTextAlignment(.center)
                        .padding()
                        .frame(maxWidth: .infinity)
                        .background(Theme.card)
                        .clipShape(RoundedRectangle(cornerRadius: 16))

                    Text("Auto-hide in \(secondsRemaining)s")
                        .foregroundStyle(.secondary)

                    Button("I've seen my word") {
                        gameVM.hideWord()
                    }
                    .buttonStyle(PrimaryButtonStyle(color: Theme.accentBlue))
                }
                .padding()
                .onAppear {
                    guard !timerStarted else { return }
                    timerStarted = true
                    gameVM.observePrivateWord(sessionId: sessionVM.sessionId, playerId: sessionVM.currentPlayerId)
                    startCountdown()
                }
            } else {
                ClueRoundView()
            }
        }
    }

    private func startCountdown() {
        Timer.scheduledTimer(withTimeInterval: 1, repeats: true) { timer in
            if secondsRemaining <= 0 || !gameVM.revealWord {
                timer.invalidate()
                gameVM.hideWord()
            } else {
                secondsRemaining -= 1
            }
        }
    }
}
