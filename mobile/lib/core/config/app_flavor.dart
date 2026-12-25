enum AppFlavor {
  dev,
  prod;

  static AppFlavor fromString(String value) {
    return switch (value.toLowerCase()) {
      'prod' => AppFlavor.prod,
      _ => AppFlavor.dev,
    };
  }
}

class EnvConfig {
  const EnvConfig._({
    required this.flavor,
    required this.apiBaseUrl,
  });

  final AppFlavor flavor;
  final String apiBaseUrl;

  bool get isDev => flavor == AppFlavor.dev;
  bool get isProd => flavor == AppFlavor.prod;

  static const String _flavorDefine = String.fromEnvironment(
    'FLAVOR',
    defaultValue: 'dev',
  );

  static const String _apiUrlDefine = String.fromEnvironment(
    'API_BASE_URL',
    defaultValue: '',
  );

  static final EnvConfig current = _resolve();

  static EnvConfig _resolve() {
    final flavor = AppFlavor.fromString(_flavorDefine);
    final defaultUrl = switch (flavor) {
      // 10.0.2.2 reaches localhost on the host machine from Android Emulator.
      AppFlavor.dev => 'http://10.0.2.2:3000/api/v1',
      AppFlavor.prod => 'https://api.srms.ju.edu.et/api/v1',
    };

    return EnvConfig._(
      flavor: flavor,
      apiBaseUrl: _apiUrlDefine.isNotEmpty ? _apiUrlDefine : defaultUrl,
    );
  }
}
