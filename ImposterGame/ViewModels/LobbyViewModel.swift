import Foundation

@MainActor
final class LobbyViewModel: ObservableObject {
    @Published var categoryOptions: [String] = ["All"]

    init() {
        reloadCategories()
    }

    func reloadCategories() {
        let categories = WordBankService.shared.categories
        categoryOptions = ["All"] + categories
    }
}
