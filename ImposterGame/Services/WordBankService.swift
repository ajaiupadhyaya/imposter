import Foundation

final class WordBankService {
    static let shared = WordBankService()
    private(set) var wordPairs: [WordPair] = []

    private init() {
        loadWordPairs()
    }

    var categories: [String] {
        Array(Set(wordPairs.map(\.category))).sorted()
    }

    func randomPair(category: String?) -> WordPair? {
        let pool: [WordPair]
        if let category, !category.isEmpty {
            pool = wordPairs.filter { $0.category == category }
        } else {
            pool = wordPairs
        }
        return pool.randomElement()
    }

    private func loadWordPairs() {
        guard let url = Bundle.main.url(forResource: "wordPairs", withExtension: "json") else {
            return
        }
        do {
            let data = try Data(contentsOf: url)
            wordPairs = try JSONDecoder().decode([WordPair].self, from: data)
        } catch {
            wordPairs = []
        }
    }
}
