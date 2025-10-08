import express from 'express';
declare class App {
    app: express.Application;
    constructor();
    private initializeMiddleware;
    private initializeRoutes;
    private initializeErrorHandling;
    initializeDatabase(): Promise<void>;
    listen(port?: number): void;
}
declare const app: App;
export default app;
//# sourceMappingURL=app.d.ts.map