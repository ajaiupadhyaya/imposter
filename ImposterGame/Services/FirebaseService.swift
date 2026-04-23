import Foundation
import FirebaseAuth
import FirebaseFirestore
import FirebaseFirestoreSwift
import FirebaseFunctions

final class FirebaseService {
    static let shared = FirebaseService()

    private let db = Firestore.firestore()
    private let auth = Auth.auth()
    private lazy var functions = Functions.functions()

    private init() {}

    var currentUserId: String? {
        auth.currentUser?.uid
    }

    @discardableResult
    func signInAnonymously() async throws -> String {
        if let uid = auth.currentUser?.uid {
            return uid
        }
        let result = try await auth.signInAnonymously()
        return result.user.uid
    }

    func createSession(sessionId: String, hostId: String) async throws {
        let sessionData: [String: Any] = [
            "hostId": hostId,
            "status": SessionStatus.lobby.rawValue,
            "currentRound": 1,
            "createdAt": FieldValue.serverTimestamp(),
            "expiresAt": Timestamp(date: Date().addingTimeInterval(2 * 60 * 60)),
            "turnOrder": [],
            "currentTurnIndex": 0,
            "selectedCategory": NSNull(),
            "revealedImposterId": NSNull(),
            "revealedImposterWord": NSNull(),
            "resultWinner": NSNull(),
            "resultReason": NSNull(),
            "resultImposterVoteCount": NSNull(),
            "resultTopVoteCount": NSNull(),
            "resultTotalVotes": NSNull(),
            "resultTopVotedPlayerIds": []
        ]
        try await db.collection("sessions").document(sessionId).setData(sessionData)
    }

    func joinSession(sessionId: String, playerId: String, name: String, isHost: Bool = false) async throws {
        let playersRef = db.collection("sessions").document(sessionId).collection("players")
        let duplicate = try await playersRef.whereField("name", isEqualTo: name).getDocuments()
        guard duplicate.documents.isEmpty else {
            throw NSError(domain: "FirebaseService", code: 409, userInfo: [NSLocalizedDescriptionKey: "Name already taken"])
        }

        let playerData: [String: Any] = [
            "name": name,
            "isHost": isHost,
            "isConnected": true,
            "clue": NSNull(),
            "vote": NSNull(),
            "isEliminated": false,
            "joinedAt": FieldValue.serverTimestamp()
        ]
        try await playersRef.document(playerId).setData(playerData)
    }

    func setCategory(sessionId: String, category: String) async throws {
        try await db.collection("sessions").document(sessionId).updateData([
            "selectedCategory": category
        ])
    }

    func startGame(sessionId: String) async throws {
        _ = try await functions.httpsCallable("startGameRound").call(["sessionId": sessionId])
    }

    func observeSession(sessionId: String, onChange: @escaping (Session?) -> Void) -> ListenerRegistration {
        db.collection("sessions").document(sessionId).addSnapshotListener { snapshot, _ in
            guard let snapshot, snapshot.exists else {
                onChange(nil)
                return
            }
            onChange(try? snapshot.data(as: Session.self))
        }
    }

    func observePlayers(sessionId: String, onChange: @escaping ([Player]) -> Void) -> ListenerRegistration {
        db.collection("sessions")
            .document(sessionId)
            .collection("players")
            .order(by: "joinedAt")
            .addSnapshotListener { snapshot, _ in
                let players = snapshot?.documents.compactMap { try? $0.data(as: Player.self) } ?? []
                onChange(players)
            }
    }

    func observePrivateWord(sessionId: String, playerId: String, onChange: @escaping (String?) -> Void) -> ListenerRegistration {
        db.collection("sessions")
            .document(sessionId)
            .collection("privateRoles")
            .document(playerId)
            .addSnapshotListener { snapshot, _ in
                let word = snapshot?.data()?["word"] as? String
                onChange(word)
            }
    }

    func submitClue(sessionId: String, playerId: String, clue: String) async throws {
        try await db.collection("sessions")
            .document(sessionId)
            .collection("players")
            .document(playerId)
            .updateData(["clue": clue])
    }

    func advanceTurn(sessionId: String, nextTurnIndex: Int) async throws {
        try await db.collection("sessions").document(sessionId).updateData([
            "currentTurnIndex": nextTurnIndex
        ])
    }

    func moveToVoting(sessionId: String) async throws {
        try await db.collection("sessions").document(sessionId).updateData([
            "status": SessionStatus.voting.rawValue
        ])
    }

    func submitVote(sessionId: String, playerId: String, targetPlayerId: String) async throws {
        try await db.collection("sessions")
            .document(sessionId)
            .collection("players")
            .document(playerId)
            .updateData(["vote": targetPlayerId])
    }

    func revealResults(sessionId: String) async throws {
        _ = try await functions.httpsCallable("finalizeVotes").call(["sessionId": sessionId])
    }

    func playAgain(sessionId: String) async throws {
        _ = try await functions.httpsCallable("resetRound").call(["sessionId": sessionId])
    }

    func kickPlayer(sessionId: String, playerId: String) async throws {
        try await db.collection("sessions")
            .document(sessionId)
            .collection("players")
            .document(playerId)
            .delete()
    }

    func markPlayerConnection(sessionId: String, playerId: String, isConnected: Bool) async throws {
        try await db.collection("sessions")
            .document(sessionId)
            .collection("players")
            .document(playerId)
            .updateData(["isConnected": isConnected])
    }

    func endGame(sessionId: String) async throws {
        let sessionRef = db.collection("sessions").document(sessionId)
        let players = try await sessionRef.collection("players").getDocuments()
        for player in players.documents {
            try await sessionRef.collection("players").document(player.documentID).delete()
        }
        let privateRoles = try await sessionRef.collection("privateRoles").getDocuments()
        for role in privateRoles.documents {
            try await sessionRef.collection("privateRoles").document(role.documentID).delete()
        }
        try await sessionRef.delete()
    }
}
