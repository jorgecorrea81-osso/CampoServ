import 'package:flutter_test/flutter_test.dart';
import 'package:geolocator/geolocator.dart';

/// HU-08: radio de geocerca = 150 m (misma regla que la app).
void main() {
  const plantaLat = 28.6353;
  const plantaLng = -106.0889;
  const radio = 150.0;

  test('mismo punto: distancia 0 → dentro', () {
    final d = Geolocator.distanceBetween(plantaLat, plantaLng, plantaLat, plantaLng);
    expect(d, lessThan(1));
    expect(d <= radio, isTrue);
  });

  test('~11 m al norte → dentro', () {
    final d = Geolocator.distanceBetween(plantaLat, plantaLng, plantaLat + 0.0001, plantaLng);
    expect(d, lessThan(radio));
  });

  test('~1 km al norte → fuera', () {
    final d = Geolocator.distanceBetween(plantaLat, plantaLng, plantaLat + 0.01, plantaLng);
    expect(d, greaterThan(radio));
  });
}
