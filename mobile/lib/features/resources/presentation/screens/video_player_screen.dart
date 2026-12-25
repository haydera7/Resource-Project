import 'package:flutter/services.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:material_ui/material_ui.dart';
import 'package:srms_student/core/security/secure_screen_helper.dart';
import 'package:srms_student/features/resources/data/repositories/resources_repository_impl.dart';
import 'package:srms_student/features/resources/domain/models/resource_access_model.dart';
import 'package:srms_student/shared/widgets/error_state_view.dart';
import 'package:video_player/video_player.dart';

class VideoPlayerScreen extends ConsumerStatefulWidget {
  const VideoPlayerScreen({
    super.key,
    required this.resourceId,
    required this.title,
    this.initialAccess,
  });

  final String resourceId;
  final String title;
  final ResourceAccessModel? initialAccess;

  @override
  ConsumerState<VideoPlayerScreen> createState() => _VideoPlayerScreenState();
}

class _VideoPlayerScreenState extends ConsumerState<VideoPlayerScreen> {
  static const _speeds = [0.5, 1.0, 1.25, 1.5, 2.0];

  VideoPlayerController? _controller;
  bool _isInitializing = true;
  bool _isFullscreen = false;
  double _playbackSpeed = 1.0;
  String? _errorMessage;

  @override
  void initState() {
    super.initState();
    SecureScreenHelper.enable();
    _initPlayer(widget.initialAccess);
  }

  @override
  void dispose() {
    _controller?.dispose();
    SecureScreenHelper.disable();
    SystemChrome.setEnabledSystemUIMode(SystemUiMode.edgeToEdge);
    SystemChrome.setPreferredOrientations([DeviceOrientation.portraitUp]);
    super.dispose();
  }

  Future<void> _initPlayer([ResourceAccessModel? existing]) async {
    setState(() {
      _isInitializing = true;
      _errorMessage = null;
    });

    await _controller?.dispose();
    _controller = null;

    try {
      final repo = ref.read(resourcesRepositoryProvider);
      final controller = await repo.runWithSignedUrlRetry<VideoPlayerController>(
        widget.resourceId,
        (access) async {
          final ctrl = VideoPlayerController.networkUrl(Uri.parse(access.url));
          await ctrl.initialize();
          return ctrl;
        },
        existing: existing,
      );

      if (!mounted) {
        await controller.dispose();
        return;
      }

      controller.addListener(() {
        if (mounted) setState(() {});
      });

      setState(() {
        _controller = controller;
        _isInitializing = false;
      });
      await controller.play();
    } catch (_) {
      if (!mounted) return;
      setState(() {
        _isInitializing = false;
        _errorMessage =
            'Unable to stream video. Check your connection and try again.';
      });
    }
  }

  void _toggleFullscreen() {
    setState(() => _isFullscreen = !_isFullscreen);
    if (_isFullscreen) {
      SystemChrome.setEnabledSystemUIMode(SystemUiMode.immersiveSticky);
      SystemChrome.setPreferredOrientations([
        DeviceOrientation.landscapeLeft,
        DeviceOrientation.landscapeRight,
      ]);
    } else {
      SystemChrome.setEnabledSystemUIMode(SystemUiMode.edgeToEdge);
      SystemChrome.setPreferredOrientations([DeviceOrientation.portraitUp]);
    }
  }

  Future<void> _setSpeed(double speed) async {
    setState(() => _playbackSpeed = speed);
    await _controller?.setPlaybackSpeed(speed);
  }

  String _formatDuration(Duration d) {
    final minutes = d.inMinutes.remainder(60).toString().padLeft(2, '0');
    final seconds = d.inSeconds.remainder(60).toString().padLeft(2, '0');
    return d.inHours > 0 ? '${d.inHours}:$minutes:$seconds' : '$minutes:$seconds';
  }

  @override
  Widget build(BuildContext context) {
    final ctrl = _controller;

    return Scaffold(
      appBar: _isFullscreen
          ? null
          : AppBar(title: Text(widget.title, overflow: TextOverflow.ellipsis)),
      body: _isInitializing
          ? const Center(child: CircularProgressIndicator())
          : _errorMessage != null || ctrl == null
              ? ErrorStateView(
                  message: _errorMessage ?? 'Video unavailable.',
                  onRetry: () => _initPlayer(null),
                )
              : Column(
                  mainAxisAlignment: MainAxisAlignment.center,
                  children: [
                    Expanded(
                      child: Center(
                        child: AspectRatio(
                          aspectRatio: ctrl.value.aspectRatio,
                          child: Stack(
                            alignment: Alignment.center,
                            children: [
                              VideoPlayer(ctrl),
                              if (ctrl.value.isBuffering)
                                const CircularProgressIndicator(),
                            ],
                          ),
                        ),
                      ),
                    ),
                    Container(
                      padding: const EdgeInsets.symmetric(
                        horizontal: 12,
                        vertical: 8,
                      ),
                      color: Theme.of(context).colorScheme.surfaceContainer,
                      child: Column(
                        mainAxisSize: MainAxisSize.min,
                        children: [
                          VideoProgressIndicator(
                            ctrl,
                            allowScrubbing: true,
                            padding: const EdgeInsets.symmetric(vertical: 6),
                          ),
                          Row(
                            children: [
                              IconButton(
                                icon: Icon(
                                  ctrl.value.isPlaying
                                      ? Icons.pause
                                      : Icons.play_arrow,
                                ),
                                onPressed: () => ctrl.value.isPlaying
                                    ? ctrl.pause()
                                    : ctrl.play(),
                              ),
                              Text(
                                '${_formatDuration(ctrl.value.position)} / ${_formatDuration(ctrl.value.duration)}',
                                style: Theme.of(context).textTheme.bodySmall,
                              ),
                              const Spacer(),
                              PopupMenuButton<double>(
                                initialValue: _playbackSpeed,
                                onSelected: _setSpeed,
                                itemBuilder: (_) => _speeds
                                    .map(
                                      (s) => PopupMenuItem(
                                        value: s,
                                        child: Text('${s}x'),
                                      ),
                                    )
                                    .toList(),
                                child: Padding(
                                  padding: const EdgeInsets.symmetric(
                                    horizontal: 8,
                                    vertical: 4,
                                  ),
                                  child: Text('${_playbackSpeed}x'),
                                ),
                              ),
                              IconButton(
                                icon: Icon(
                                  _isFullscreen
                                      ? Icons.fullscreen_exit
                                      : Icons.fullscreen,
                                ),
                                onPressed: _toggleFullscreen,
                              ),
                            ],
                          ),
                        ],
                      ),
                    ),
                  ],
                ),
    );
  }
}
