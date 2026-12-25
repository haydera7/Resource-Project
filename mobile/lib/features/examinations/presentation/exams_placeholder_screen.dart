import 'package:material_ui/material_ui.dart';

class ExamsPlaceholderScreen extends StatelessWidget {
  const ExamsPlaceholderScreen({super.key});

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Examinations')),
      body: const Center(
        child: Text(
          'Examinations placeholder — implemented in examinations module.',
        ),
      ),
    );
  }
}
