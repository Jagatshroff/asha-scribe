// Liquid Glass design system for SwiftUI: LiquidGlassCard and
// MorphingLiquidButton. iOS 17+; uses the system Liquid Glass on iOS 26+.
// Written to the iOS 26 SDK; compile and check in Xcode before shipping.
import SwiftUI

enum LG {
    // Spring: stiffness 350, damping 28, mass 0.8 (zeta 0.84, ~420 ms).
    static let spring = Animation.interpolatingSpring(mass: 0.8, stiffness: 350, damping: 28)
    static let cardRadius: CGFloat = 24        // 20-28
    static let buttonHeight: CGFloat = 52
    static let pressedRadius: CGFloat = 16
    static let accent = Color(red: 0.043, green: 0.431, blue: 0.310)   // #0B6E4F
    static let accentHi = Color(red: 0.075, green: 0.580, blue: 0.420) // #13946B

    static func rim(_ scheme: ColorScheme) -> LinearGradient {
        LinearGradient(
            colors: [.white.opacity(scheme == .dark ? 0.32 : 0.45), .white.opacity(scheme == .dark ? 0.05 : 0.08)],
            startPoint: .topLeading, endPoint: .bottomTrailing)
    }

    // Text-bearing scrim, >= 4.5:1 over any backdrop.
    static func scrim(_ scheme: ColorScheme) -> Color {
        scheme == .dark ? Color(red: 18 / 255, green: 18 / 255, blue: 24 / 255).opacity(0.72) : .white.opacity(0.72)
    }
}

enum GlassLevel {
    case card, overlay, modal
    // SwiftUI materials do not take a blur radius; these are the closest
    // system thicknesses to 16 / 24 / 36 px.
    var material: Material {
        switch self {
        case .card: return .ultraThinMaterial
        case .overlay: return .thinMaterial
        case .modal: return .regularMaterial
        }
    }
}

// MARK: - LiquidGlassCard

struct LiquidGlassCard<Content: View>: View {
    var level: GlassLevel = .card
    @ViewBuilder var content: () -> Content

    @Environment(\.colorScheme) private var scheme
    @Environment(\.accessibilityReduceTransparency) private var reduceTransparency

    private var shape: RoundedRectangle {
        RoundedRectangle(cornerRadius: LG.cardRadius, style: .continuous)
    }

    var body: some View {
        content()
            .padding(20)
            .frame(maxWidth: .infinity, alignment: .leading)
            .modifier(GlassBackground(shape: shape, level: level, reduceTransparency: reduceTransparency, scheme: scheme))
            .overlay(shape.strokeBorder(LG.rim(scheme), lineWidth: 1))
            .overlay(alignment: .top) {
                // Inner top-edge sheen.
                shape
                    .fill(LinearGradient(colors: [.white.opacity(scheme == .dark ? 0.12 : 0.35), .clear],
                                         startPoint: .top, endPoint: .center))
                    .allowsHitTesting(false)
                    .opacity(reduceTransparency ? 0 : 1)
            }
            .shadow(color: .black.opacity(scheme == .dark ? 0.45 : 0.12), radius: 16, x: 0, y: 8)
    }
}

private struct GlassBackground: ViewModifier {
    let shape: RoundedRectangle
    let level: GlassLevel
    let reduceTransparency: Bool
    let scheme: ColorScheme

    func body(content: Content) -> some View {
        if reduceTransparency {
            content.background(Color(.secondarySystemBackground), in: shape)
        } else if #available(iOS 26, *) {
            content
                .background(LG.scrim(scheme).opacity(0.5), in: shape)
                .glassEffect(.regular, in: shape)
        } else {
            content
                .background(LG.scrim(scheme), in: shape)
                .background(level.material, in: shape)
        }
    }
}

// MARK: - MorphingLiquidButton

struct MorphingLiquidButtonStyle: ButtonStyle {
    var prominent = true

    @Environment(\.isEnabled) private var isEnabled
    @Environment(\.colorScheme) private var scheme
    @Environment(\.accessibilityReduceMotion) private var reduceMotion
    @Environment(\.accessibilityReduceTransparency) private var reduceTransparency

    func makeBody(configuration: Configuration) -> some View {
        let pressed = configuration.isPressed && isEnabled
        // Pill at rest, squircle while pressed.
        let shape = RoundedRectangle(cornerRadius: pressed ? LG.pressedRadius : LG.buttonHeight / 2, style: .continuous)

        return configuration.label
            .font(.body.weight(.semibold))
            .foregroundStyle(prominent ? Color.white : Color.primary)
            .padding(.horizontal, 24)
            .frame(minWidth: 44, minHeight: LG.buttonHeight)
            .background {
                if prominent {
                    shape.fill(LinearGradient(colors: [LG.accentHi, LG.accent], startPoint: .top, endPoint: .bottom))
                } else if reduceTransparency {
                    shape.fill(Color(.secondarySystemBackground))
                } else {
                    shape.fill(LG.scrim(scheme)).background(.thinMaterial, in: shape)
                }
            }
            .overlay(shape.strokeBorder(LG.rim(scheme), lineWidth: 1))
            .overlay(alignment: .top) {
                shape.fill(LinearGradient(colors: [.white.opacity(0.35), .clear], startPoint: .top, endPoint: .center))
                    .allowsHitTesting(false)
            }
            .shadow(color: .black.opacity(0.12), radius: pressed ? 8 : 16, x: 0, y: pressed ? 4 : 8)
            .scaleEffect(pressed && !reduceMotion ? 0.97 : 1)
            .opacity(isEnabled ? 1 : 0.45)
            .contentShape(shape)
            .animation(reduceMotion ? nil : LG.spring, value: pressed)
    }
}

extension ButtonStyle where Self == MorphingLiquidButtonStyle {
    static var liquid: MorphingLiquidButtonStyle { MorphingLiquidButtonStyle() }
    static var liquidGlass: MorphingLiquidButtonStyle { MorphingLiquidButtonStyle(prominent: false) }
}

// MARK: - Usage

#Preview {
    ZStack {
        LinearGradient(colors: [.teal, .indigo], startPoint: .topLeading, endPoint: .bottomTrailing).ignoresSafeArea()
        VStack(spacing: 16) {
            LiquidGlassCard {
                VStack(alignment: .leading, spacing: 6) {
                    Text("Follow-ups due").font(.headline)
                    Text("3 today, 1 overdue").foregroundStyle(.secondary)
                }
            }
            Button("Record a visit") {}.buttonStyle(.liquid)
            Button("View all") {}.buttonStyle(.liquidGlass)
        }
        .padding()
    }
}
