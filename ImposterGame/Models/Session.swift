import Foundation
import FirebaseFirestore
import FirebaseFirestoreSwift

enum SessionStatus: String, Codable {
    case lobby
    case playing
    case voting
    case results
}

struct Session: Codable, Identifiable {
    @DocumentID var id: String?
    var hostId: String
    var status: SessionStatus
    var currentRound: Int
    var createdAt: Timestamp
    var turnOrder: [String]
    var currentTurnIndex: Int
    var selectedCategory: String?
    var revealedImposterId: String?
    var revealedImposterWord: String?
    var resultWinner: String?
    var resultReason: String?
    var resultImposterVoteCount: Int?
    var resultTopVoteCount: Int?
    var resultTotalVotes: Int?
    var resultTopVotedPlayerIds: [String]?

    init(
        id: String? = nil,
        hostId: String,
        status: SessionStatus = .lobby,
        currentRound: Int = 1,
        createdAt: Timestamp = Timestamp(date: Date()),
        turnOrder: [String] = [],
        currentTurnIndex: Int = 0,
        selectedCategory: String? = nil,
        revealedImposterId: String? = nil,
        revealedImposterWord: String? = nil,
        resultWinner: String? = nil,
        resultReason: String? = nil,
        resultImposterVoteCount: Int? = nil,
        resultTopVoteCount: Int? = nil,
        resultTotalVotes: Int? = nil,
        resultTopVotedPlayerIds: [String]? = nil
    ) {
        self.id = id
        self.hostId = hostId
        self.status = status
        self.currentRound = currentRound
        self.createdAt = createdAt
        self.turnOrder = turnOrder
        self.currentTurnIndex = currentTurnIndex
        self.selectedCategory = selectedCategory
        self.revealedImposterId = revealedImposterId
        self.revealedImposterWord = revealedImposterWord
        self.resultWinner = resultWinner
        self.resultReason = resultReason
        self.resultImposterVoteCount = resultImposterVoteCount
        self.resultTopVoteCount = resultTopVoteCount
        self.resultTotalVotes = resultTotalVotes
        self.resultTopVotedPlayerIds = resultTopVotedPlayerIds
    }
}
