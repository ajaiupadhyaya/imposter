import Foundation
import FirebaseFirestore

@MainActor
final class SessionViewModel: ObservableObject {
    @Published var sessionId: String = ""
    @Published var session: Session?
    @Published var players: [Player] = []
    @Published var currentPlayerId: String = ""
    @Published var currentPlayerName: String = ""
    @Published var isHostFlow: Bool = false
    @Published var isAuthenticated: Bool = false
    @Published var errorMessage: String?
    @Published var isLoading: Bool = false
    @Published var selectedCategory: String = "All"

    private let firebase = FirebaseService.shared
    private var sessionListener: ListenerRegistration?
    private var playersListener: ListenerRegistration?

    deinit {
        sessionListener?.remove()
        playersListener?.remove()
    }

    func bootstrapAuth() async {
        do {
            isLoading = true
            currentPlayerId = try await firebase.signInAnonymously()
            isAuthenticated = true
        } catch {
            errorMessage = error.localizedDescription
        }
        isLoading = false
    }

    func hostGame(with name: String) async {
        do {
            errorMessage = nil
            isLoading = true
            isHostFlow = true
            currentPlayerName = name
            if currentPlayerId.isEmpty {
                currentPlayerId = try await firebase.signInAnonymously()
            }
            let newSessionId = Self.makeSessionCode()
            try await firebase.createSession(sessionId: newSessionId, hostId: currentPlayerId)
            try await firebase.joinSession(sessionId: newSessionId, playerId: currentPlayerId, name: name, isHost: true)
            sessionId = newSessionId
            observeSession()
            observePlayers()
        } catch {
            errorMessage = error.localizedDescription
        }
        isLoading = false
    }

    func joinGame(sessionId: String, name: String) async {
        do {
            errorMessage = nil
            isLoading = true
            isHostFlow = false
            currentPlayerName = name
            if currentPlayerId.isEmpty {
                currentPlayerId = try await firebase.signInAnonymously()
            }
            try await firebase.joinSession(sessionId: sessionId, playerId: currentPlayerId, name: name, isHost: false)
            self.sessionId = sessionId
            observeSession()
            observePlayers()
        } catch {
            errorMessage = error.localizedDescription
        }
        isLoading = false
    }

    func setCategory(_ category: String) async {
        guard !sessionId.isEmpty else { return }
        do {
            selectedCategory = category
            try await firebase.setCategory(sessionId: sessionId, category: category == "All" ? "" : category)
        } catch {
            errorMessage = error.localizedDescription
        }
    }

    func startGame() async {
        guard players.count >= 3 else {
            errorMessage = "At least 3 players are required."
            return
        }
        guard !sessionId.isEmpty else { return }
        do {
            try await firebase.startGame(sessionId: sessionId)
        } catch {
            errorMessage = error.localizedDescription
        }
    }

    func kickPlayer(_ playerId: String) async {
        guard !sessionId.isEmpty else { return }
        do {
            try await firebase.kickPlayer(sessionId: sessionId, playerId: playerId)
        } catch {
            errorMessage = error.localizedDescription
        }
    }

    func endGame() async {
        guard !sessionId.isEmpty else { return }
        do {
            try await firebase.endGame(sessionId: sessionId)
            resetLocalState()
        } catch {
            errorMessage = error.localizedDescription
        }
    }

    func updateConnectionState(isConnected: Bool) async {
        guard !sessionId.isEmpty, !currentPlayerId.isEmpty else { return }
        do {
            try await firebase.markPlayerConnection(
                sessionId: sessionId,
                playerId: currentPlayerId,
                isConnected: isConnected
            )
        } catch {
            errorMessage = error.localizedDescription
        }
    }

    func resetLocalState() {
        sessionId = ""
        session = nil
        players = []
        errorMessage = nil
        isHostFlow = false
        currentPlayerName = ""
        selectedCategory = "All"
        sessionListener?.remove()
        playersListener?.remove()
    }

    private func observeSession() {
        sessionListener?.remove()
        sessionListener = firebase.observeSession(sessionId: sessionId) { [weak self] session in
            self?.session = session
        }
    }

    private func observePlayers() {
        playersListener?.remove()
        playersListener = firebase.observePlayers(sessionId: sessionId) { [weak self] players in
            self?.players = players
        }
    }

    static func makeSessionCode() -> String {
        let alphabet = Array("ABCDEFGHJKLMNPQRSTUVWXYZ23456789")
        return String((0..<6).map { _ in alphabet.randomElement() ?? "X" })
    }
}
