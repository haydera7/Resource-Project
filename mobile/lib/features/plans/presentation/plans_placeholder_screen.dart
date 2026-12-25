import 'package:material_ui/material_ui.dart';

class PlansPlaceholderScreen extends StatelessWidget {
  const PlansPlaceholderScreen({super.key});

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Plans')),
      body: const Center(
        child: Text('Plans placeholder — implemented in plans module.'),
      ),
    );
  }
}
