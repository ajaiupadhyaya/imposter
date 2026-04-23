import Foundation
import FirebaseFirestore
import FirebaseFirestoreSwift

enum PlayerRole: String, Codable {
    case player
    case imposter
}

struct Player: Codable, Identifiable, Equatable {
    @DocumentID var id: String?
    var name: String
    var isHost: Bool
    var isConnected: Bool
    var clue: String?
    var vote: String?
    var isEliminated: Bool
    var joinedAt: Timestamp

    init(
        id: String? = nil,
        name: String,
        isHost: Bool = false,
        isConnected: Bool = true,
        clue: String? = nil,
        vote: String? = nil,
        isEliminated: Bool = false,
        joinedAt: Timestamp = Timestamp(date: Date())
    ) {
        self.id = id
        self.name = name
        self.isHost = isHost
        self.isConnected = isConnected
        self.clue = clue
        self.vote = vote
        self.isEliminated = isEliminated
        self.joinedAt = joinedAt
    }
}
