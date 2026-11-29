// Liquid Glass design system for Flutter: LiquidGlassCard and
// MorphingLiquidButton. Flutter 3.27+. Not compiled here; run
// `flutter analyze` before shipping.
import 'dart:ui' as ui;

import 'package:flutter/material.dart';
import 'package:flutter/physics.dart';

class LG {
  // Spring: stiffness 350, damping 28, mass 0.8 (zeta 0.84, ~420 ms).
  static const spring = SpringDescription(mass: 0.8, stiffness: 350, damping: 28);
  static const cardRadius = 24.0; // 20-28
  static const buttonHeight = 52.0;
  static const pressedRadius = 16.0;
  static const accent = Color(0xFF0B6E4F);
  static const accentHi = Color(0xFF13946B);

  // CSS blur(px) is a Gaussian standard deviation, so sigma == px.
  static const blurCard = 16.0, blurOverlay = 24.0, blurModal = 36.0;
  static const satCard = 1.4, satOverlay = 1.6, satModal = 1.8;

  static bool dark(BuildContext c) => Theme.of(c).brightness == Brightness.dark;

  // Text-bearing scrim, >= 4.5:1 over any backdrop.
  static Color scrim(BuildContext c) =>
      dark(c) ? const Color(0xB8121218) : const Color(0xB8FFFFFF); // 0.72

  // Flutter exposes no "Reduce Transparency" flag; high contrast is the
  // closest system signal, so both fall back to a solid surface.
  static bool solid(BuildContext c) => MediaQuery.highContrastOf(c);
  static bool reduceMotion(BuildContext c) => MediaQuery.disableAnimationsOf(c);

  static List<Color> rim(BuildContext c) => dark(c)
      ? [Colors.white.withValues(alpha: 0.32), Colors.white.withValues(alpha: 0.05)]
      : [Colors.white.withValues(alpha: 0.45), Colors.white.withValues(alpha: 0.08)];

  static List<BoxShadow> shadow(BuildContext c) => [
        BoxShadow(color: Colors.black.withValues(alpha: dark(c) ? 0.45 : 0.12), blurRadius: 32, offset: const Offset(0, 8)),
        BoxShadow(color: Colors.black.withValues(alpha: dark(c) ? 0.30 : 0.06), blurRadius: 2, offset: const Offset(0, 1)),
      ];

  // Blur plus a saturation boost in one filter.
  static ui.ImageFilter glass(double sigma, double saturation) => ui.ImageFilter.compose(
        outer: ui.ColorFilter.matrix(_saturation(saturation)),
        inner: ui.ImageFilter.blur(sigmaX: sigma, sigmaY: sigma),
      );

  static List<double> _saturation(double s) {
    const r = 0.2126, g = 0.7152, b = 0.0722;
    final i = 1 - s;
    return [
      r * i + s, g * i, b * i, 0, 0,
      r * i, g * i + s, b * i, 0, 0,
      r * i, g * i, b * i + s, 0, 0,
      0, 0, 0, 1, 0,
    ];
  }
}

enum GlassLevel { card, overlay, modal }

/// Paints the 1px top-left to bottom-right rim on a rounded rectangle.
class _RimPainter extends CustomPainter {
  _RimPainter(this.radius, this.colors);
  final double radius;
  final List<Color> colors;

  @override
  void paint(Canvas canvas, Size size) {
    final rect = Offset.zero & size;
    final paint = Paint()
      ..style = PaintingStyle.stroke
      ..strokeWidth = 1
      ..shader = LinearGradient(begin: Alignment.topLeft, end: Alignment.bottomRight, colors: colors).createShader(rect);
    canvas.drawRRect(RRect.fromRectAndRadius(rect.deflate(0.5), Radius.circular(radius)), paint);
  }

  @override
  bool shouldRepaint(_RimPainter old) => old.radius != radius || old.colors != colors;
}

// ---------------------------------------------------------------- Card

class LiquidGlassCard extends StatelessWidget {
  const LiquidGlassCard({super.key, required this.child, this.level = GlassLevel.card, this.padding = const EdgeInsets.all(20)});

  final Widget child;
  final GlassLevel level;
  final EdgeInsets padding;

  @override
  Widget build(BuildContext context) {
    final radius = BorderRadius.circular(LG.cardRadius);
    final (sigma, sat) = switch (level) {
      GlassLevel.card => (LG.blurCard, LG.satCard),
      GlassLevel.overlay => (LG.blurOverlay, LG.satOverlay),
      GlassLevel.modal => (LG.blurModal, LG.satModal),
    };
    final solid = LG.solid(context);

    final surface = DecoratedBox(
      decoration: BoxDecoration(
        borderRadius: radius,
        // BoxDecoration takes color or gradient, never both.
        color: solid ? Theme.of(context).colorScheme.surfaceContainerHigh : null,
        // Inner top-edge sheen fading into the scrim.
        gradient: solid
            ? null
            : LinearGradient(
                begin: Alignment.topCenter,
                end: Alignment.center,
                colors: [Colors.white.withValues(alpha: LG.dark(context) ? 0.10 : 0.30), LG.scrim(context)],
              ),
      ),
      child: CustomPaint(
        foregroundPainter: _RimPainter(LG.cardRadius, LG.rim(context)),
        child: Padding(padding: padding, child: child),
      ),
    );

    return DecoratedBox(
      // Shadow sits outside the clip.
      decoration: BoxDecoration(borderRadius: radius, boxShadow: LG.shadow(context)),
      child: ClipRRect(
        borderRadius: radius,
        child: solid ? surface : BackdropFilter(filter: LG.glass(sigma, sat), child: surface),
      ),
    );
  }
}

// ---------------------------------------------------------------- Button

class MorphingLiquidButton extends StatefulWidget {
  const MorphingLiquidButton({super.key, required this.label, required this.onPressed, this.prominent = true, this.icon});

  final String label;
  final VoidCallback? onPressed;
  final bool prominent;
  final Widget? icon;

  @override
  State<MorphingLiquidButton> createState() => _MorphingLiquidButtonState();
}

class _MorphingLiquidButtonState extends State<MorphingLiquidButton> with SingleTickerProviderStateMixin {
  // 0 = resting pill, 1 = pressed squircle. Unbounded so the spring can
  // overshoot slightly.
  late final AnimationController _press = AnimationController.unbounded(vsync: this);

  void _to(double target) {
    if (LG.reduceMotion(context)) {
      _press.value = target;
      return;
    }
    _press.animateWith(SpringSimulation(LG.spring, _press.value, target, _press.velocity));
  }

  @override
  void dispose() {
    _press.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final enabled = widget.onPressed != null;
    final fg = widget.prominent ? Colors.white : Theme.of(context).colorScheme.onSurface;

    return Semantics(
      button: true,
      enabled: enabled,
      label: widget.label,
      excludeSemantics: true,
      child: GestureDetector(
        onTapDown: enabled ? (_) => _to(1) : null,
        onTapUp: enabled ? (_) => _to(0) : null,
        onTapCancel: enabled ? () => _to(0) : null,
        onTap: widget.onPressed,
        child: AnimatedBuilder(
          animation: _press,
          builder: (context, child) {
            final t = _press.value;
            final r = ui.lerpDouble(LG.buttonHeight / 2, LG.pressedRadius, t)!;
            final radius = BorderRadius.circular(r);
            Widget face = Container(
              constraints: const BoxConstraints(minWidth: 44, minHeight: LG.buttonHeight),
              padding: const EdgeInsets.symmetric(horizontal: 24),
              decoration: BoxDecoration(
                borderRadius: radius,
                gradient: widget.prominent
                    ? const LinearGradient(begin: Alignment.topCenter, end: Alignment.bottomCenter, colors: [LG.accentHi, LG.accent])
                    : null,
                color: widget.prominent ? null : LG.scrim(context),
              ),
              foregroundDecoration: BoxDecoration(
                borderRadius: radius,
                // Specular sheen on the top half.
                gradient: LinearGradient(
                  begin: Alignment.topCenter,
                  end: Alignment.center,
                  colors: [Colors.white.withValues(alpha: 0.30), Colors.white.withValues(alpha: 0)],
                ),
              ),
              child: CustomPaint(
                foregroundPainter: _RimPainter(r, LG.rim(context)),
                child: Row(
                  mainAxisSize: MainAxisSize.min,
                  mainAxisAlignment: MainAxisAlignment.center,
                  children: [
                    if (widget.icon != null) ...[widget.icon!, const SizedBox(width: 8)],
                    Text(widget.label, style: TextStyle(color: fg, fontSize: 17, fontWeight: FontWeight.w600)),
                  ],
                ),
              ),
            );
            if (!widget.prominent && !LG.solid(context)) {
              face = ClipRRect(borderRadius: radius, child: BackdropFilter(filter: LG.glass(LG.blurOverlay, LG.satOverlay), child: face));
            }
            return Opacity(
              opacity: enabled ? 1 : 0.45,
              child: Transform.scale(
                scale: 1 - 0.03 * t,
                child: DecoratedBox(
                  decoration: BoxDecoration(borderRadius: radius, boxShadow: LG.shadow(context)),
                  child: face,
                ),
              ),
            );
          },
        ),
      ),
    );
  }
}

// ---------------------------------------------------------------- Usage
//
// Stack(children: [
//   const Positioned.fill(child: DecoratedBox(decoration: BoxDecoration(
//     gradient: LinearGradient(colors: [Colors.teal, Colors.indigo])))),
//   Padding(padding: const EdgeInsets.all(16), child: Column(children: [
//     const LiquidGlassCard(child: Text('Follow-ups due: 3 today')),
//     const SizedBox(height: 16),
//     MorphingLiquidButton(label: 'Record a visit', onPressed: () {}),
//   ])),
// ])
