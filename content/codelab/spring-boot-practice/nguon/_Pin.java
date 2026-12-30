class Pin {
    static void check() {
        synchronized (new Object()) {
            try { Thread.sleep(100); }
            catch (InterruptedException interrupted) { Thread.currentThread().interrupt(); }
        }
    }
    public static void main(String[] args) throws InterruptedException {
        Thread.startVirtualThread(Pin::check).join();
    }
}
