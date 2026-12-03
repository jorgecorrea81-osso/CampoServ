import 'package:flutter_test/flutter_test.dart';
import 'package:geolocator/geolocator.dart';

/// Smoke: el paquete de geolocalización responde (base de HU-08).
void main() {
  test('Geolocator.distanceBetween es usable', () {
    final d = Geolocator.distanceBetween(28.63, -106.08, 28.63, -106.08);
    expect(d, equals(0));
  });
}
