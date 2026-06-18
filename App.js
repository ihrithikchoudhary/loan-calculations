import { StatusBar } from "expo-status-bar";
import { LinearGradient } from "expo-linear-gradient";
import { useMemo, useState } from "react";
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View
} from "react-native";

const { calculateLoanPlan } = require("./src/loanLogic");

function MetricCard({ label, value, tone }) {
  const colors =
    tone === "saffron"
      ? ["rgba(255,153,51,0.28)", "rgba(255,255,255,0.08)"]
      : tone === "green"
        ? ["rgba(19,136,8,0.28)", "rgba(255,255,255,0.08)"]
        : ["rgba(255,255,255,0.12)", "rgba(255,255,255,0.06)"];

  return (
    <LinearGradient colors={colors} style={styles.metricCard}>
      <Text style={styles.metricLabel}>{label}</Text>
      <Text style={styles.metricValue} adjustsFontSizeToFit numberOfLines={1}>
        {value}
      </Text>
    </LinearGradient>
  );
}

function InstallmentWire({ installments }) {
  return (
    <View style={styles.timeline}>
      <LinearGradient
        colors={["#ff9933", "rgba(255,255,255,0.72)", "#138808"]}
        style={styles.timelineWire}
      />

      {installments.map((item) => (
        <View key={item.id} style={styles.installmentRow}>
          <LinearGradient
            colors={["#ff9933", "#f8fafc", "#138808"]}
            style={styles.node}
          >
            <Text style={styles.nodeText}>{item.id}</Text>
          </LinearGradient>

          <View style={styles.installmentText}>
            <Text style={styles.installmentTitle}>{item.title}</Text>
            <Text style={styles.installmentDate}>Due {item.formattedDueDate}</Text>
          </View>

          <View style={styles.amountPill}>
            <Text style={styles.amountPillText}>{item.formattedAmount}</Text>
          </View>
        </View>
      ))}
    </View>
  );
}

export default function App() {
  const [loanAmount, setLoanAmount] = useState("");
  const [loanDate, setLoanDate] = useState("");
  const [plan, setPlan] = useState(null);

  const currentYear = useMemo(() => new Date().getFullYear(), []);

  function handleCalculate() {
    try {
      setPlan(calculateLoanPlan(loanAmount, loanDate));
    } catch (error) {
      setPlan(null);
      Alert.alert("Check details", error.message);
    }
  }

  return (
    <LinearGradient
      colors={["#110f0d", "#151812", "#07130d"]}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={styles.screen}
    >
      <StatusBar style="light" />
      <SafeAreaView style={styles.safeArea}>
        <KeyboardAvoidingView
          behavior={Platform.OS === "ios" ? "padding" : undefined}
          style={styles.keyboardView}
        >
          <ScrollView
            contentContainerStyle={styles.scrollContent}
            keyboardShouldPersistTaps="handled"
          >
            <View style={styles.glowSaffron} />
            <View style={styles.glowGreen} />

            <View style={styles.shell}>
              <LinearGradient
                colors={["rgba(255,255,255,0.13)", "rgba(255,255,255,0.055)"]}
                style={styles.panel}
              >
                <View style={styles.brandRow}>
                  <LinearGradient
                    colors={["#ff9933", "#ffffff", "#138808"]}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 0 }}
                    style={styles.brandLine}
                  />
                  <Text style={styles.eyebrow}>Bharat finance</Text>
                </View>

                <Text style={styles.title}>Loan Calculator</Text>
                <Text style={styles.subtitle}>
                  Estimate credited value, payable amount, charges, and a six month
                  repayment plan.
                </Text>

                <View style={styles.inputGroup}>
                  <Text style={styles.label}>Loan Amount (₹)</Text>
                  <TextInput
                    value={loanAmount}
                    onChangeText={setLoanAmount}
                    placeholder="Enter loan amount"
                    placeholderTextColor="#94a3b8"
                    keyboardType="decimal-pad"
                    maxLength={12}
                    style={styles.input}
                  />
                </View>

                <View style={styles.inputGroup}>
                  <Text style={styles.label}>Loan Disbursed Date</Text>
                  <TextInput
                    value={loanDate}
                    onChangeText={setLoanDate}
                    placeholder={`${currentYear}-06-18`}
                    placeholderTextColor="#94a3b8"
                    keyboardType="numbers-and-punctuation"
                    maxLength={10}
                    style={styles.input}
                  />
                </View>

                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Calculate loan repayment plan"
                  onPress={handleCalculate}
                  style={({ pressed }) => [
                    styles.buttonWrap,
                    pressed && styles.buttonPressed
                  ]}
                >
                  <LinearGradient
                    colors={["#ff8a1f", "#f8fafc", "#138808"]}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 1 }}
                    style={styles.button}
                  >
                    <View style={styles.buttonIcon}>
                      <Text style={styles.buttonIconText}>₹</Text>
                    </View>
                    <Text style={styles.buttonText}>Calculate Loan</Text>
                  </LinearGradient>
                </Pressable>
              </LinearGradient>

              <LinearGradient
                colors={["rgba(255,255,255,0.12)", "rgba(255,255,255,0.055)"]}
                style={styles.resultPanel}
              >
                {plan ? (
                  <>
                    <Text style={styles.sectionTitle}>Repayment Summary</Text>

                    <View style={styles.metricGrid}>
                      <MetricCard
                        label="Loan Amount"
                        value={plan.formatted.loanAmount}
                        tone="saffron"
                      />
                      <MetricCard
                        label="Credited Amount"
                        value={plan.formatted.creditedAmount}
                        tone="green"
                      />
                      <MetricCard
                        label="Total Payable"
                        value={plan.formatted.totalPayable}
                      />
                      <MetricCard
                        label="Interest & Charges"
                        value={plan.formatted.charges}
                      />
                    </View>

                    <Text style={styles.timelineTitle}>Connected Installments</Text>
                    <InstallmentWire installments={plan.installments} />
                  </>
                ) : (
                  <View style={styles.emptyState}>
                    <LinearGradient
                      colors={[
                        "rgba(255,153,51,0.28)",
                        "rgba(255,255,255,0.13)",
                        "rgba(19,136,8,0.3)"
                      ]}
                      style={styles.orb}
                    >
                      <Text style={styles.orbText}>₹</Text>
                    </LinearGradient>
                    <Text style={styles.emptyTitle}>Ready to calculate</Text>
                    <Text style={styles.emptyCopy}>
                      Enter the loan details to generate your glass-style repayment
                      summary and connected installment path.
                    </Text>
                  </View>
                )}
              </LinearGradient>
            </View>

            <Text style={styles.footer}>© Developer Hrithik choudhary</Text>
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1
  },
  safeArea: {
    flex: 1
  },
  keyboardView: {
    flex: 1
  },
  scrollContent: {
    flexGrow: 1,
    padding: 18,
    paddingBottom: 28
  },
  glowSaffron: {
    position: "absolute",
    top: 18,
    left: -56,
    width: 230,
    height: 230,
    borderRadius: 115,
    backgroundColor: "rgba(255,123,31,0.2)"
  },
  glowGreen: {
    position: "absolute",
    top: 120,
    right: -62,
    width: 250,
    height: 250,
    borderRadius: 125,
    backgroundColor: "rgba(8,120,64,0.22)"
  },
  shell: {
    gap: 16
  },
  panel: {
    borderRadius: 28,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.14)",
    padding: 22,
    shadowColor: "#000",
    shadowOpacity: 0.32,
    shadowRadius: 30,
    shadowOffset: { width: 0, height: 20 },
    elevation: 8
  },
  resultPanel: {
    minHeight: 480,
    borderRadius: 28,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.14)",
    padding: 20,
    shadowColor: "#000",
    shadowOpacity: 0.24,
    shadowRadius: 24,
    shadowOffset: { width: 0, height: 16 },
    elevation: 6
  },
  brandRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 18
  },
  brandLine: {
    width: 32,
    height: 3,
    borderRadius: 10
  },
  eyebrow: {
    color: "#ffd6a3",
    fontSize: 12,
    fontWeight: "800",
    letterSpacing: 1.1,
    textTransform: "uppercase"
  },
  title: {
    color: "#f8fafc",
    fontSize: 42,
    lineHeight: 43,
    fontWeight: "900",
    marginBottom: 10
  },
  subtitle: {
    color: "#cbd5e1",
    fontSize: 15,
    lineHeight: 23,
    marginBottom: 24
  },
  inputGroup: {
    marginBottom: 16
  },
  label: {
    color: "#e2e8f0",
    fontSize: 13,
    fontWeight: "800",
    marginBottom: 8
  },
  input: {
    height: 56,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.16)",
    backgroundColor: "rgba(2,6,23,0.42)",
    color: "#ffffff",
    fontSize: 16,
    paddingHorizontal: 16
  },
  buttonWrap: {
    borderRadius: 18,
    marginTop: 4
  },
  buttonPressed: {
    opacity: 0.82,
    transform: [{ scale: 0.99 }]
  },
  button: {
    height: 58,
    borderRadius: 18,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10
  },
  buttonIcon: {
    width: 25,
    height: 25,
    borderRadius: 13,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(7,19,13,0.13)"
  },
  buttonIconText: {
    color: "#07130d",
    fontWeight: "900"
  },
  buttonText: {
    color: "#07130d",
    fontSize: 16,
    fontWeight: "900"
  },
  sectionTitle: {
    color: "#f8fafc",
    fontSize: 24,
    fontWeight: "900",
    marginBottom: 16
  },
  metricGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
    marginBottom: 24
  },
  metricCard: {
    width: "48%",
    minHeight: 112,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.13)",
    padding: 14,
    justifyContent: "space-between"
  },
  metricLabel: {
    color: "#a7b1c2",
    fontSize: 11,
    fontWeight: "900",
    textTransform: "uppercase"
  },
  metricValue: {
    color: "#ffffff",
    fontSize: 22,
    fontWeight: "900"
  },
  timelineTitle: {
    color: "#f8fafc",
    fontSize: 18,
    fontWeight: "900",
    marginBottom: 16
  },
  timeline: {
    position: "relative",
    gap: 12
  },
  timelineWire: {
    position: "absolute",
    top: 28,
    bottom: 28,
    left: 17,
    width: 2,
    borderRadius: 10
  },
  installmentRow: {
    minHeight: 76,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.12)",
    backgroundColor: "rgba(255,255,255,0.075)",
    paddingVertical: 12,
    paddingRight: 12
  },
  node: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
    marginLeft: 0
  },
  nodeText: {
    color: "#07130d",
    fontWeight: "900"
  },
  installmentText: {
    flex: 1
  },
  installmentTitle: {
    color: "#f8fafc",
    fontSize: 15,
    fontWeight: "900"
  },
  installmentDate: {
    color: "#a7b1c2",
    fontSize: 13,
    marginTop: 4
  },
  amountPill: {
    minWidth: 92,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: "rgba(134,239,172,0.18)",
    backgroundColor: "rgba(19,136,8,0.18)",
    paddingVertical: 10,
    paddingHorizontal: 10,
    alignItems: "center"
  },
  amountPillText: {
    color: "#dcfce7",
    fontWeight: "900",
    fontSize: 13
  },
  emptyState: {
    flex: 1,
    minHeight: 420,
    alignItems: "center",
    justifyContent: "center"
  },
  orb: {
    width: 154,
    height: 154,
    borderRadius: 77,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.16)",
    marginBottom: 22
  },
  orbText: {
    color: "#ffffff",
    fontSize: 52,
    fontWeight: "900"
  },
  emptyTitle: {
    color: "#f8fafc",
    fontSize: 24,
    fontWeight: "900",
    marginBottom: 8
  },
  emptyCopy: {
    maxWidth: 320,
    color: "#cbd5e1",
    fontSize: 15,
    lineHeight: 23,
    textAlign: "center"
  },
  footer: {
    color: "rgba(248,250,252,0.72)",
    textAlign: "center",
    fontSize: 13,
    fontWeight: "700",
    marginTop: 18
  }
});
