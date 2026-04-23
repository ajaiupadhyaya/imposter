import Foundation
import FirebaseFirestore

@MainActor
final class GameViewModel: ObservableObject {
    @Published var privateWord: String = ""
    @Published var revealWord: Bool = true
    @Published var clueInput: String = ""
    @Published var voteSelection: String?
    @Published var resultsText: String = ""
    @Published var voteTally: [String: Int] = [:]
    @Published var errorMessage: String?

    private let firebase = FirebaseService.shared
    private var privateWordListener: ListenerRegistration?

    deinit {
        privateWordListener?.remove()
    }

    func observePrivateWord(sessionId: String, playerId: String) {
        privateWordListener?.remove()
        privateWordListener = firebase.observePrivateWord(sessionId: sessionId, playerId: playerId) { [weak self] word in
            self?.privateWord = word ?? "Imposter"
        }
    }

    func hideWord() {
        revealWord = false
    }

    func submitClue(session: Session?, myPlayerId: String) async {
        guard let session, let currentTurnPlayerId = session.turnOrder[safe: session.currentTurnIndex] else {
            return
        }
        guard currentTurnPlayerId == myPlayerId else {
            errorMessage = "Wait for your turn."
            return
        }
        let clue = clueInput.trimmingCharacters(in: .whitespacesAndNewlines).lowercased()
        guard !clue.isEmpty, !clue.contains(" ") else {
            errorMessage = "Submit exactly one word."
            return
        }

        do {
            try await firebase.submitClue(sessionId: session.id ?? "", playerId: myPlayerId, clue: clue)
            clueInput = ""
            HapticService.success()

            let nextTurn = session.currentTurnIndex + 1
            if nextTurn >= session.turnOrder.count {
                try await firebase.moveToVoting(sessionId: session.id ?? "")
            } else {
                try await firebase.advanceTurn(sessionId: session.id ?? "", nextTurnIndex: nextTurn)
            }
        } catch {
            errorMessage = error.localizedDescription
        }
    }

    func submitVote(sessionId: String, myPlayerId: String) async {
        guard let target = voteSelection, target != myPlayerId else {
            errorMessage = "Pick another player."
            return
        }
        do {
            try await firebase.submitVote(sessionId: sessionId, playerId: myPlayerId, targetPlayerId: target)
            HapticService.tap()
        } catch {
            errorMessage = error.localizedDescription
        }
    }

    func maybeRevealResults(sessionId: String, players: [Player]) async {
        let everyoneVoted = players.allSatisfy { !$0.isEliminated && $0.vote != nil }
        guard everyoneVoted else { return }
        do {
            try await firebase.revealResults(sessionId: sessionId)
        } catch {
            errorMessage = error.localizedDescription
        }
    }

    func computeResults(players: [Player], session: Session?) {
        var tally: [String: Int] = [:]
        players.compactMap(\.vote).forEach { vote in
            tally[vote, default: 0] += 1
        }
        voteTally = tally

        guard let session else {
            resultsText = "Round complete."
            return
        }

        if session.resultWinner == "players" {
            resultsText = "The group found the imposter."
        } else if session.resultWinner == "imposter" {
            resultsText = "The imposter wins."
        } else {
            resultsText = "Round complete."
        }
    }

    func playAgain(sessionId: String) async {
        do {
            revealWord = true
            voteSelection = nil
            clueInput = ""
            try await firebase.playAgain(sessionId: sessionId)
        } catch {
            errorMessage = error.localizedDescription
        }
    }

    func skipDisconnectedTurnIfNeeded(session: Session?, players: [Player], isHost: Bool) async {
        guard isHost, let session, let sessionId = session.id else { return }
        guard let currentTurnId = session.turnOrder[safe: session.currentTurnIndex] else { return }
        guard let currentPlayer = players.first(where: { $0.id == currentTurnId }) else { return }
        guard currentPlayer.isConnected == false else { return }

        let nextTurn = session.currentTurnIndex + 1
        do {
            if nextTurn >= session.turnOrder.count {
                try await firebase.moveToVoting(sessionId: sessionId)
            } else {
                try await firebase.advanceTurn(sessionId: sessionId, nextTurnIndex: nextTurn)
            }
        } catch {
            errorMessage = error.localizedDescription
        }
    }
}
