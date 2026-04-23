import Foundation

struct WordPair: Codable, Identifiable, Hashable {
    var id: String { "\(category)-\(word)-\(imposterWord)" }
    let category: String
    let word: String
    let imposterWord: String
}
