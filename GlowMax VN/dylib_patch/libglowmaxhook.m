#import <Foundation/Foundation.h>
#import <objc/runtime.h>

@interface GlowMaxHook : NSObject
@end

@implementation GlowMaxHook

+ (void)load {
    static dispatch_once_t onceToken;
    dispatch_once(&onceToken, ^{
        NSLog(@"[GlowMaxHook] Loaded dylib");
        [self swizzleRevenueCat];
    });
}

+ (void)swizzleRevenueCat {
    Class entitlementInfoClass = NSClassFromString(@"RCEntitlementInfo");
    if (entitlementInfoClass) {
        SEL origSel = NSSelectorFromString(@"isActive");
        Method m = class_getInstanceMethod(entitlementInfoClass, origSel);
        if (m) {
            IMP newImp = imp_implementationWithBlock(^BOOL(id selfObj) {
                return YES;
            });
            method_setImplementation(m, newImp);
            NSLog(@"[GlowMaxHook] Swizzled RCEntitlementInfo.isActive -> YES");
        }
    }
}

@end
