import 'package:flutter/material.dart';
import 'package:geolocator/geolocator.dart';
import 'package:image_picker/image_picker.dart';
import 'package:intl/intl.dart';
import 'package:supabase_flutter/supabase_flutter.dart';
import 'package:url_launcher/url_launcher.dart';

/// URL de producción CampoServ (anon). Nunca service role.
/// El APK de Release se generó con --dart-define apuntando a este mismo proyecto.
/// Override local: --dart-define=SUPABASE_URL=... --dart-define=SUPABASE_ANON_KEY=...
const supabaseUrl = String.fromEnvironment(
  'SUPABASE_URL',
  defaultValue: 'https://sumbrduacqqgipftztqj.supabase.co',
);
const supabaseAnonKey = String.fromEnvironment(
  'SUPABASE_ANON_KEY',
  defaultValue: '',
);

Future<void> main() async {
  WidgetsFlutterBinding.ensureInitialized();
  await Supabase.initialize(url: supabaseUrl, anonKey: supabaseAnonKey);
  runApp(const CampoServApp());
}

final supabase = Supabase.instance.client;

class CampoServApp extends StatelessWidget {
  const CampoServApp({super.key});

  @override
  Widget build(BuildContext context) {
    return MaterialApp(
      title: 'CampoServ',
      debugShowCheckedModeBanner: false,
      theme: ThemeData(
        colorScheme: ColorScheme.fromSeed(
          seedColor: const Color(0xFF0F4C5C),
          primary: const Color(0xFF0F4C5C),
        ),
        useMaterial3: true,
        elevatedButtonTheme: ElevatedButtonThemeData(
          style: ElevatedButton.styleFrom(minimumSize: const Size.fromHeight(48)),
        ),
      ),
      home: const AuthGate(),
    );
  }
}

class AuthGate extends StatelessWidget {
  const AuthGate({super.key});

  @override
  Widget build(BuildContext context) {
    return StreamBuilder<AuthState>(
      stream: supabase.auth.onAuthStateChange,
      builder: (context, snapshot) {
        final session = supabase.auth.currentSession;
        if (session == null) return const LoginPage();
        return const OrdenesPage();
      },
    );
  }
}

class LoginPage extends StatefulWidget {
  const LoginPage({super.key});

  @override
  State<LoginPage> createState() => _LoginPageState();
}

class _LoginPageState extends State<LoginPage> {
  final emailCtrl = TextEditingController();
  final passCtrl = TextEditingController();
  String? error;
  bool loading = false;

  Future<void> _login() async {
    setState(() {
      loading = true;
      error = null;
    });
    try {
      final res = await supabase.auth.signInWithPassword(
        email: emailCtrl.text.trim(),
        password: passCtrl.text,
      );
      final perfil = await supabase
          .from('perfiles')
          .select('rol')
          .eq('id', res.user!.id)
          .maybeSingle();
      if (perfil == null || perfil['rol'] != 'tecnico') {
        await supabase.auth.signOut();
        setState(() => error = 'Esta app es solo para técnicos.');
      }
    } on AuthException catch (e) {
      setState(() => error = e.message);
    } catch (_) {
      setState(() => error = 'No se pudo iniciar sesión. Revisa la red.');
    } finally {
      if (mounted) setState(() => loading = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      body: SafeArea(
        child: Padding(
          padding: const EdgeInsets.all(24),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.stretch,
            children: [
              const SizedBox(height: 48),
              Text(
                'CampoServ',
                style: Theme.of(context).textTheme.headlineMedium?.copyWith(
                      color: const Color(0xFF0F4C5C),
                      fontWeight: FontWeight.w700,
                    ),
              ),
              const Text('Órdenes del técnico', style: TextStyle(color: Colors.black54)),
              const SizedBox(height: 32),
              TextField(
                controller: emailCtrl,
                decoration: const InputDecoration(labelText: 'Correo', border: OutlineInputBorder()),
                keyboardType: TextInputType.emailAddress,
              ),
              const SizedBox(height: 12),
              TextField(
                controller: passCtrl,
                decoration: const InputDecoration(labelText: 'Contraseña', border: OutlineInputBorder()),
                obscureText: true,
              ),
              if (error != null) ...[
                const SizedBox(height: 12),
                Text(error!, style: const TextStyle(color: Colors.red)),
              ],
              const SizedBox(height: 20),
              ElevatedButton(
                onPressed: loading ? null : _login,
                child: Text(loading ? 'Entrando…' : 'Entrar'),
              ),
            ],
          ),
        ),
      ),
    );
  }
}

class OrdenesPage extends StatefulWidget {
  const OrdenesPage({super.key});

  @override
  State<OrdenesPage> createState() => _OrdenesPageState();
}

class _OrdenesPageState extends State<OrdenesPage> {
  List<Map<String, dynamic>> ordenes = [];
  bool loading = true;
  String? error;

  @override
  void initState() {
    super.initState();
    _cargar();
  }

  Future<void> _cargar() async {
    setState(() {
      loading = true;
      error = null;
    });
    try {
      final uid = supabase.auth.currentUser!.id;
      final data = await supabase
          .from('ordenes')
          .select('*, planta:plantas(*)')
          .eq('tecnico_id', uid)
          .inFilter('estado', ['ASIGNADA', 'EN_SITIO'])
          .order('fecha_programada');
      setState(() => ordenes = List<Map<String, dynamic>>.from(data));
    } catch (_) {
      setState(() => error = 'No se pudieron cargar las órdenes. Desliza para reintentar.');
    } finally {
      if (mounted) setState(() => loading = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Mis órdenes'),
        actions: [
          IconButton(
            onPressed: () => supabase.auth.signOut(),
            icon: const Icon(Icons.logout),
          ),
        ],
      ),
      body: RefreshIndicator(
        onRefresh: _cargar,
        child: loading
            ? ListView(children: const [SizedBox(height: 120), Center(child: CircularProgressIndicator())])
            : error != null
                ? ListView(children: [Padding(padding: const EdgeInsets.all(24), child: Text(error!))])
                : ordenes.isEmpty
                    ? ListView(children: const [
                        SizedBox(height: 120),
                        Center(child: Text('No tienes órdenes abiertas.')),
                      ])
                    : ListView.separated(
                        itemCount: ordenes.length,
                        separatorBuilder: (_, __) => const Divider(height: 1),
                        itemBuilder: (context, i) {
                          final o = ordenes[i];
                          final planta = o['planta'] as Map<String, dynamic>?;
                          return ListTile(
                            contentPadding: const EdgeInsets.symmetric(horizontal: 16, vertical: 8),
                            title: Text('${o['folio']} · ${planta?['nombre'] ?? ''}'),
                            subtitle: Text(
                              '${o['estado']} · ${o['fecha_programada']}\n${planta?['direccion'] ?? ''}',
                            ),
                            isThreeLine: true,
                            onTap: () async {
                              await Navigator.of(context).push(
                                MaterialPageRoute(builder: (_) => OrdenDetallePage(ordenId: o['id'] as String)),
                              );
                              _cargar();
                            },
                          );
                        },
                      ),
      ),
    );
  }
}

class OrdenDetallePage extends StatefulWidget {
  const OrdenDetallePage({super.key, required this.ordenId});
  final String ordenId;

  @override
  State<OrdenDetallePage> createState() => _OrdenDetallePageState();
}

class _OrdenDetallePageState extends State<OrdenDetallePage> {
  Map<String, dynamic>? orden;
  double? distancia;
  bool loading = true;
  bool busy = false;
  String? message;
  final notasCtrl = TextEditingController();

  @override
  void initState() {
    super.initState();
    _cargar();
  }

  Future<void> _cargar() async {
    setState(() => loading = true);
    final data = await supabase
        .from('ordenes')
        .select('*, planta:plantas(*), evidencias(*)')
        .eq('id', widget.ordenId)
        .single();
    setState(() {
      orden = data;
      loading = false;
    });
    await _actualizarDistancia();
  }

  Future<void> _actualizarDistancia() async {
    final planta = orden?['planta'] as Map<String, dynamic>?;
    if (planta == null) return;
    final permiso = await Geolocator.requestPermission();
    if (permiso == LocationPermission.denied || permiso == LocationPermission.deniedForever) {
      setState(() => message = 'Se necesita permiso de ubicación para el check-in.');
      return;
    }
    final pos = await Geolocator.getCurrentPosition();
    final d = Geolocator.distanceBetween(
      pos.latitude,
      pos.longitude,
      (planta['latitud'] as num).toDouble(),
      (planta['longitud'] as num).toDouble(),
    );
    setState(() => distancia = d);
  }

  Future<void> _checkIn() async {
    setState(() => busy = true);
    try {
      final planta = orden!['planta'] as Map<String, dynamic>;
      final pos = await Geolocator.getCurrentPosition();
      final d = Geolocator.distanceBetween(
        pos.latitude,
        pos.longitude,
        (planta['latitud'] as num).toDouble(),
        (planta['longitud'] as num).toDouble(),
      );
      if (d > 150) {
        setState(() => message = 'Estás a ${d.round()} m. Debes estar a 150 m o menos.');
        return;
      }
      await supabase.from('ordenes').update({
        'estado': 'EN_SITIO',
        'llegada_at': DateTime.now().toUtc().toIso8601String(),
        'llegada_lat': pos.latitude,
        'llegada_lng': pos.longitude,
      }).eq('id', widget.ordenId);
      await _cargar();
      setState(() => message = 'Llegada registrada.');
    } catch (_) {
      setState(() => message = 'No se pudo registrar la llegada. Revisa la red.');
    } finally {
      if (mounted) setState(() => busy = false);
    }
  }

  Future<void> _tomarFoto(String etiqueta) async {
    setState(() => busy = true);
    try {
      final picker = ImagePicker();
      final file = await picker.pickImage(
        source: ImageSource.camera,
        imageQuality: 55,
        maxWidth: 1280,
      );
      if (file == null) return;
      final bytes = await file.readAsBytes();
      final uid = supabase.auth.currentUser!.id;
      final path = '$uid/${widget.ordenId}/${etiqueta}_${DateTime.now().millisecondsSinceEpoch}.jpg';
      await supabase.storage.from('evidencias').uploadBinary(
            path,
            bytes,
            fileOptions: const FileOptions(contentType: 'image/jpeg', upsert: true),
          );
      await supabase.from('evidencias').insert({
        'orden_id': widget.ordenId,
        'etiqueta': etiqueta,
        'storage_path': path,
      });
      await _cargar();
    } catch (_) {
      setState(() => message = 'No se pudo subir la foto. Revisa la red.');
    } finally {
      if (mounted) setState(() => busy = false);
    }
  }

  Future<void> _comoLlegar() async {
    final planta = orden?['planta'] as Map<String, dynamic>?;
    if (planta == null) return;
    final lat = (planta['latitud'] as num).toDouble();
    final lng = (planta['longitud'] as num).toDouble();
    final uri = Uri.parse(
      'https://www.google.com/maps/dir/?api=1&destination=$lat,$lng&travelmode=driving',
    );
    final ok = await launchUrl(uri, mode: LaunchMode.externalApplication);
    if (!ok && mounted) {
      setState(() => message = 'No se pudo abrir la navegación.');
    }
  }

  Future<void> _cerrar() async {
    final evidencias = List<Map<String, dynamic>>.from(orden?['evidencias'] ?? []);
    final tieneAntes = evidencias.any((e) => e['etiqueta'] == 'Antes');
    final tieneDespues = evidencias.any((e) => e['etiqueta'] == 'Despues');
    if (!tieneAntes || !tieneDespues) {
      setState(() => message = 'Se requieren fotos Antes y Después.');
      return;
    }
    if (notasCtrl.text.trim().isEmpty) {
      setState(() => message = 'Captura las notas del trabajo.');
      return;
    }
    setState(() => busy = true);
    try {
      await supabase.from('ordenes').update({
        'estado': 'COMPLETADA',
        'cierre_at': DateTime.now().toUtc().toIso8601String(),
        'notas': notasCtrl.text.trim(),
      }).eq('id', widget.ordenId);
      if (mounted) Navigator.of(context).pop();
    } catch (_) {
      setState(() => message = 'No se pudo cerrar la orden.');
    } finally {
      if (mounted) setState(() => busy = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    if (loading || orden == null) {
      return const Scaffold(body: Center(child: CircularProgressIndicator()));
    }
    final planta = orden!['planta'] as Map<String, dynamic>;
    final estado = orden!['estado'] as String;
    final dentro = distancia != null && distancia! <= 150;
    final df = DateFormat('dd/MM/yyyy');

    return Scaffold(
      appBar: AppBar(title: Text(orden!['folio'] as String)),
      body: ListView(
        padding: const EdgeInsets.all(16),
        children: [
          Text(planta['nombre'] as String, style: Theme.of(context).textTheme.titleLarge),
          Text(planta['direccion'] as String),
          const SizedBox(height: 8),
          Text(orden!['descripcion'] as String),
          const SizedBox(height: 8),
          Text('Estado: $estado'),
          Text('Fecha: ${orden!['fecha_programada']}'),
          if (orden!['clima_disponible'] == true)
            Text(
              'Clima: máx ${orden!['clima_temp_max']} °C · mín ${orden!['clima_temp_min']} °C · lluvia ${orden!['clima_prob_lluvia']} %',
            )
          else
            const Text('Pronóstico no disponible'),
          const SizedBox(height: 12),
          OutlinedButton.icon(
            onPressed: _comoLlegar,
            icon: const Icon(Icons.navigation),
            label: const Text('Cómo llegar'),
          ),
          const SizedBox(height: 16),
          if (estado == 'ASIGNADA') ...[
            Text(
              distancia == null ? 'Obteniendo ubicación…' : 'Distancia a la planta: ${distancia!.round()} m',
              style: const TextStyle(fontSize: 16, fontWeight: FontWeight.w600),
            ),
            const SizedBox(height: 8),
            ElevatedButton(
              onPressed: busy || !dentro ? null : _checkIn,
              child: Text(dentro ? 'Registrar llegada' : 'Fuera de geocerca (150 m)'),
            ),
            TextButton(onPressed: _actualizarDistancia, child: const Text('Actualizar distancia')),
          ],
          if (estado == 'EN_SITIO') ...[
            ElevatedButton(onPressed: busy ? null : () => _tomarFoto('Antes'), child: const Text('Foto Antes')),
            const SizedBox(height: 8),
            ElevatedButton(onPressed: busy ? null : () => _tomarFoto('Despues'), child: const Text('Foto Después')),
            const SizedBox(height: 12),
            TextField(
              controller: notasCtrl,
              maxLines: 3,
              decoration: const InputDecoration(
                labelText: 'Notas del trabajo',
                border: OutlineInputBorder(),
              ),
            ),
            const SizedBox(height: 12),
            ElevatedButton(
              onPressed: busy ? null : _cerrar,
              child: const Text('Cerrar orden'),
            ),
          ],
          if (message != null) ...[
            const SizedBox(height: 12),
            Text(message!, style: const TextStyle(color: Colors.deepOrange)),
          ],
          const SizedBox(height: 8),
          Text('Hoy: ${df.format(DateTime.now())}', style: const TextStyle(color: Colors.black45)),
        ],
      ),
    );
  }
}
